import { API_BASE_URL, SITE_CODE } from './counselConfig';
import { getClientSessionKey } from './chatStorage';

export interface ChatReply {
  sessionId: string | null;
  content: string;
  followUps: string[];
  hasAnswer: boolean;
}

export type CounselErrorCode =
  | 'network' | 'timeout' | 'unavailable' | 'rate_limited'
  | 'invalid_request' | 'invalid_response' | 'server' | 'unexpected';

export class CounselRequestError extends Error {
  constructor(readonly code: CounselErrorCode, message: string) {
    super(message);
    this.name = 'CounselRequestError';
  }
}

export interface HistoryMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export interface HistoryResult {
  sessionId: string;
  messages: HistoryMessage[];
}

function extractFollowUps(json: unknown): string[] {
  const response = (json as { response?: { followUps?: unknown } } | null)?.response;
  const raw = response?.followUps;
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
    .slice(0, 3);
}

/**
 * 400 응답에서 보여 줄 문구. common-api 는 오류를 {code, message} 로 주고, message 는
 * 사용자에게 그대로 보여 줄 수 있는 문구다(예: "메시지는 2000자 이내로 보내 주세요.").
 */
async function invalidRequestMessage(response: Response): Promise<string> {
  try {
    const json = (await response.json()) as { message?: unknown };
    if (typeof json.message === 'string' && json.message.trim()) return json.message;
  } catch {
    /* 본문이 JSON 이 아니면 기본 문구 */
  }
  return '보낸 내용을 받을 수 없었어요. 내용을 조금 줄여서 다시 보내 주세요.';
}

/**
 * 상담 메시지 1건 전송. 네트워크 실패/비2xx 는 한국어 메시지로 throw.
 * 모델명·raw payload 는 클라이언트 경계에서 의도적으로 버린다.
 */
export async function sendChatMessage({
  sessionId,
  userMessage,
  signal,
}: {
  sessionId: string | null;
  userMessage: string;
  signal?: AbortSignal;
}): Promise<ChatReply> {
  const url = `${API_BASE_URL}/api/sites/${encodeURIComponent(SITE_CODE)}/chat/completions`;
  const body = {
    sessionId: sessionId || null,
    clientSessionKey: getClientSessionKey(),
    messages: [{ role: 'user', content: userMessage }],
  };

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new CounselRequestError('network', '상담 연결이 잠시 어려워요. 잠시 후 다시 시도해 주세요.');
  }

  if (response.status === 504 || response.status === 408) {
    throw new CounselRequestError('timeout', '답변이 조금 늦어지고 있어요. 잠시 후 다시 보내주세요.');
  }
  if (response.status === 503) {
    throw new CounselRequestError('unavailable', '상담이 잠시 점검 중이에요. 곧 다시 열릴게요.');
  }
  if (response.status === 429) {
    throw new CounselRequestError('rate_limited', '잠깐 사이를 두고 다시 보내주실래요? 너무 빠르게 보내셨어요.');
  }
  if (response.status === 400) {
    // 같은 내용을 다시 보내도 또 거절되므로 "다시 시도" 대신 서버가 준 이유를 보여 준다.
    throw new CounselRequestError('invalid_request', await invalidRequestMessage(response));
  }
  if (!response.ok) {
    throw new CounselRequestError('server', '답변을 가져오지 못했어요. 다시 시도해 주세요.');
  }

  let json: { sessionId?: string; content?: string } | null;
  try {
    json = await response.json();
  } catch {
    throw new CounselRequestError('invalid_response', '답변을 이해하지 못했어요. 다시 시도해 주세요.');
  }

  const answer = typeof json?.content === 'string' ? json.content : '';
  return {
    sessionId: typeof json?.sessionId === 'string' ? json.sessionId : null,
    content: answer.trim() ? answer : '음… 지금은 답이 잘 떠오르지 않아요. 조금 다른 이야기를 들려주실 수 있을까요?',
    followUps: extractFollowUps(json),
    hasAnswer: Boolean(answer.trim()),
  };
}

/**
 * 이전 세션의 대화 기록을 불러와 새로고침 후에도 흐름을 잇는다.
 * 세션이 사라졌으면(404/오류) null — 호출자는 새로 시작하면 된다.
 */
export async function fetchSessionHistory({
  sessionId,
  signal,
}: {
  sessionId: string | null;
  signal?: AbortSignal;
}): Promise<HistoryResult | null> {
  if (!sessionId) return null;
  const url = `${API_BASE_URL}/api/sites/${encodeURIComponent(SITE_CODE)}/chat/sessions/${encodeURIComponent(sessionId)}`;
  let response: Response;
  try {
    response = await fetch(url, { method: 'GET', signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    return null;
  }
  if (response.status === 404 || !response.ok) return null;

  try {
    const json = (await response.json()) as {
      sessionId: string;
      messages?: { messageId: number; role: string; content: string }[];
    };
    const messages = Array.isArray(json.messages) ? json.messages : [];
    return {
      sessionId: json.sessionId,
      messages: messages
        .filter(
          (message) =>
            (message.role === 'user' || message.role === 'assistant') &&
            typeof message.content === 'string' &&
            message.content.trim().length > 0,
        )
        .map((message) => ({
          id: `db-${message.messageId}`,
          role: message.role as 'user' | 'assistant',
          content: message.content,
        })),
    };
  } catch {
    return null;
  }
}
