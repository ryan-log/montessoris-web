'use client'

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import styles from './CounselWidget.module.css'
import { MAX_MESSAGE_LENGTH } from './counselConfig'
import { useChatSession } from './useChatSession'
import { isChromelessPath } from '@/lib/routes'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { trackCounselOpen } from '@/lib/analytics'

/**
 * 몬테소리 상담 위젯.
 * - 모든 페이지 우하단에 떠 있는 런처 → 탭하면 상담 패널이 열린다.
 * - 모바일: /counsel 페이지로 이동 / sm 이상: 우하단 카드 팝업.
 * - 페르소나 '마리' — 아이를 차분히 관찰하도록 돕는 몬테소리 길잡이.
 * - 사이트의 stone 팔레트 + 세이지 그린(#5f8d76) 악센트로 차분한 자연 톤.
 * - 추가 의존성 없이 CSS Module 애니메이션만 사용(전역 CSS 비오염).
 */
const SAGE = '#5f8d76'

// 남은 글자가 이만큼 이하가 되면 입력창 아래에 글자 수를 보여 준다.
// 붙여 넣은 글이 maxLength 에서 잘려도 알 수 있게 하려는 것이다.
const COUNT_HINT_FROM = MAX_MESSAGE_LENGTH - 200

export default function CounselWidget() {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  if (isChromelessPath(pathname)) {
    return null
  }

  // 데스크톱 상담 팝업의 열림 여부는 URL(?counsel=open)을 단일 소스로 삼는다.
  // 홈 CTA들도 router.push('?counsel=open') 로 동일하게 위젯을 연다.
  // (effect 안에서 setState 하지 않으므로 cascading render / lint 이슈가 없다.)
  const open = searchParams.get('counsel') === 'open'

  const handleOpen = () => {
    if (isMobile) {
      router.push('/counsel')
    } else {
      router.push('?counsel=open')
    }
  }

  const handleClose = () => {
    // URL에서 counsel 파라미터를 제거하면 팝업이 닫힌다.
    const params = new URLSearchParams(searchParams.toString())
    params.delete('counsel')
    const query = params.toString()
    router.replace(query ? `${pathname}?${query}` : pathname)
  }

  return (
    <>
      {!open && <Launcher onOpen={handleOpen} />}
      {open && <CounselPanel onClose={handleClose} />}
    </>
  )
}

function Launcher({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="몬테소리 상담 열기"
      className={`${styles.pulse} fixed right-5 z-[80] flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95`}
      style={{ bottom: 'max(env(safe-area-inset-bottom), 1.25rem)', backgroundColor: SAGE }}
    >
      <ChatIcon />
    </button>
  )
}

export function CounselPanel({
  onClose,
  isPage = false,
}: {
  onClose?: () => void
  isPage?: boolean
}) {
  const router = useRouter()
  const { messages, status, send, reset } = useChatSession()
  const [value, setValue] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const isBusy = status === 'thinking' || status === 'restoring'

  // 상담 패널이 열림 (팝업/페이지 공통). 마운트 시 1회.
  useEffect(() => {
    trackCounselOpen(isPage ? 'page' : 'popup')
  }, [isPage])

  // 모바일/브라우저 배경 스크롤 방지 (모달일 때만)
  useEffect(() => {
    if (isPage) return
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [isPage])

  useLayoutEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, status])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    const newHeight = Math.min(el.scrollHeight, 120)
    el.style.height = newHeight + 'px'
    el.style.overflowY = el.scrollHeight > 120 ? 'auto' : 'hidden'
  }, [value])

  const submit = (text?: string) => {
    const v = (text ?? value).trim()
    if (!v || isBusy) return
    send(v)
    setValue('')
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      submit()
    }
  }

  const handleClose = () => {
    if (onClose) {
      onClose()
    } else {
      router.back()
    }
  }

  const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant')
  const followUps = !isBusy && lastAssistant?.followUps ? lastAssistant.followUps : []

  const containerClasses = isPage
    ? 'w-full h-[100dvh] sm:h-[650px] sm:max-h-[85vh] sm:w-[500px] sm:rounded-3xl sm:border sm:border-ink/10 sm:shadow-2xl flex flex-col bg-paper overflow-hidden'
    : `${styles.sheetUp} overscroll-contain fixed inset-0 z-[90] flex flex-col bg-paper sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[600px] sm:max-h-[85vh] sm:w-[380px] sm:overflow-hidden sm:rounded-3xl sm:border sm:border-ink/10 sm:shadow-2xl`

  return (
    <div
      role={isPage ? undefined : 'dialog'}
      aria-modal={isPage ? undefined : 'true'}
      aria-label="몬테소리 상담"
      className={containerClasses}
    >
      {/* 헤더 */}
      <header className="flex items-center gap-3 border-b border-ink/[0.08] bg-linen/60 px-4 py-3 backdrop-blur-sm">
        {isPage && (
          <button
            type="button"
            onClick={handleClose}
            aria-label="뒤로 가기"
            className="mr-1 flex h-8 w-8 items-center justify-center rounded-full text-ink/60 transition-colors hover:bg-ink/5"
          >
            <BackIcon />
          </button>
        )}
        <CounselorAvatar />
        <div className="min-w-0 flex-1">
          {isPage ? (
            <h1 className="truncate text-sm font-bold text-ink">
              24시간 무료 AI 몬테소리 육아 상담
            </h1>
          ) : (
            <p className="truncate text-sm font-bold text-ink">마리 · 몬테소리 상담</p>
          )}
          <p className="truncate text-[11px] text-ink/60">
            {status === 'thinking'
              ? '마리 선생님이 마음을 살피는 중…'
              : status === 'restoring'
                ? '이전 이야기를 불러오는 중…'
                : '아이를 함께 관찰하고 이야기 나눠요'}
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="rounded-full px-2.5 py-1 text-[11px] font-medium text-ink/60 transition-colors hover:bg-ink/5"
          aria-label="새 대화 시작"
        >
          새 대화
        </button>
        {!isPage && (
          <button
            type="button"
            onClick={handleClose}
            aria-label="상담 닫기"
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink/60 transition-colors hover:bg-ink/5"
          >
            <CloseIcon />
          </button>
        )}
      </header>

      {/* 메시지 */}
      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4">
        {messages.map((m) => (
          <Bubble key={m.id} role={m.role} isError={m.isError}>
            {m.content}
          </Bubble>
        ))}
        {status === 'thinking' && <TypingBubble />}
      </div>

      {/* 후속 제안 칩 */}
      {followUps.length > 0 && (
        <div className="flex flex-wrap gap-2 px-4 pb-1">
          {followUps.map((f, i) => (
            <button
              key={i}
              type="button"
              onClick={() => submit(f)}
              className={`${styles.popIn} rounded-full border border-ink/10 bg-white px-3 py-1.5 text-xs text-ink/80 transition-colors hover:border-sage hover:text-sage-deep`}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      {/* 입력 */}
      <div
        className="border-t border-ink/[0.08] bg-white/95 px-3 pt-2.5 backdrop-blur-sm"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 0.625rem)' }}
      >
        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            aria-describedby="counsel-data-note"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            rows={1}
            maxLength={MAX_MESSAGE_LENGTH}
            disabled={status === 'restoring'}
            placeholder={status === 'restoring' ? '이전 대화를 불러오는 중…' : '여기에 마음을 적어보세요…'}
            aria-label="상담 메시지 입력"
            className="max-h-[120px] min-h-[40px] flex-1 resize-none rounded-2xl border border-ink/15 bg-white px-3 py-2 text-sm leading-relaxed text-ink outline-none placeholder:text-ink/40 focus:border-sage overflow-hidden"
          />
          <button
            type="button"
            onClick={() => submit()}
            disabled={isBusy || !value.trim()}
            aria-label="보내기"
            className={
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition ' +
              (isBusy || !value.trim() ? 'cursor-not-allowed bg-ink/20' : 'bg-sage hover:bg-sage-deep active:scale-95')
            }
          >
            <SendIcon />
          </button>
        </div>
        <p className="mt-1 px-1 text-center text-[9px] leading-normal text-ink/45">
          Enter 전송 · Shift+Enter 줄바꿈
          {value.length >= COUNT_HINT_FROM && (
            <span className={value.length >= MAX_MESSAGE_LENGTH ? 'font-medium text-red-700' : undefined}>
              {' · '}
              {value.length}/{MAX_MESSAGE_LENGTH}자
            </span>
          )}
          <br />
          <span id="counsel-data-note">입력은 답변을 위해 AI 상담 서버로 전송됩니다. 아이의 이름, 연락처, 주소, 건강 정보는 입력하지 말아 주세요. <a href="/privacy/" className="underline">개인정보처리방침</a></span>
        </p>
      </div>
    </div>
  )
}

function Bubble({
  role,
  isError,
  children,
}: {
  role: 'user' | 'assistant'
  isError?: boolean
  children: React.ReactNode
}) {
  const isUser = role === 'user'
  return (
    <div className={'flex ' + (isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={
          `${styles.popIn} max-w-[82%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm leading-relaxed [overflow-wrap:anywhere] ` +
          (isUser
            ? 'rounded-br-md bg-sage text-white'
            : isError
              ? 'rounded-bl-md bg-red-50 text-red-700 ring-1 ring-red-100'
              : 'rounded-bl-md bg-white text-ink/85 ring-1 ring-ink/10')
        }
      >
        {children}
      </div>
    </div>
  )
}

function TypingBubble() {
  return (
    <div className="flex justify-start">
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3 ring-1 ring-ink/10">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`${styles.dot} h-1.5 w-1.5 rounded-full bg-sage`}
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  )
}

function CounselorAvatar() {
  return (
    <span
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-sm"
      style={{ background: 'linear-gradient(135deg, #7fae97 0%, #4e7a66 100%)' }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="12" cy="9.5" r="4.5" fill="#fff" opacity="0.95" />
        <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" fill="#fff" opacity="0.95" />
        <path d="M10 9.2q2 1.4 4 0" stroke="#4e7a66" strokeWidth="1.3" strokeLinecap="round" fill="none" />
      </svg>
    </span>
  )
}

function ChatIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9A1.5 1.5 0 0 1 18.5 16H9l-4 3.5V16H5.5A1.5 1.5 0 0 1 4 14.5v-9Z"
        fill="currentColor"
      />
      <circle cx="9" cy="10" r="1.1" fill="#4e7a66" />
      <circle cx="12.5" cy="10" r="1.1" fill="#4e7a66" />
      <circle cx="16" cy="10" r="1.1" fill="#4e7a66" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function BackIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SendIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M3.4 20.4 21 12 3.4 3.6 3.4 10.2 16 12 3.4 13.8Z" fill="currentColor" />
    </svg>
  )
}
