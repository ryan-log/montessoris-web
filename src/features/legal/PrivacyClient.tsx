import { DEFAULT_LOCALE, getDefaultDictionary } from "@/lib/dictionaries"
import { PageHeader } from "@/components/PageHeader"

const dict = getDefaultDictionary()
const locale = DEFAULT_LOCALE

export default function PrivacyClient() {
  return (
    <div className="pt-16">
      <PageHeader title={dict.privacy.title} />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="prose prose-neutral max-w-none space-y-6 text-ink/75 prose-headings:font-display prose-headings:text-ink prose-strong:text-ink prose-a:text-sage-deep">
          {locale === "ko" ? (
            <>
              <p>본 개인정보처리방침은 몬테소리(이하 &apos;회사&apos;)가 운영하는 웹사이트 이용자의 개인정보를 보호하고 관련 법령을 준수하기 위해 수립되었습니다.</p>
              
              <h2 className="text-xl font-semibold text-ink mt-8">1. 수집하는 개인정보 항목</h2>
              <p>AI 육아 도구를 사용하면 보호자가 입력한 내용과 대화 연결에 필요한 브라우저 키 및 대화 식별자가 상담 서버에 전송됩니다. 브라우저에는 대화 복원과 이용 제한에 사용하는 키가 저장됩니다.</p>
              <ul className="list-disc pl-5">
                <li>이름, 연락처, 주소, 아이의 건강 정보는 입력하지 마세요.</li>
              </ul>

              <h2 className="text-xl font-semibold text-ink mt-8">2. 개인정보의 수집 및 이용 목적</h2>
              <p>도구는 답변 제공과 이전 대화 연결을 위해 입력을 처리합니다. Google Analytics에는 글 읽기나 도구 작동 여부와 같은 이용 이벤트를 전송할 수 있습니다.</p>
              <ul className="list-disc pl-5">
                <li>대화 내용과 대화 식별자는 분석 이벤트에서 제외합니다.</li>
              </ul>

              <h2 className="text-xl font-semibold text-ink mt-8">3. 광고 및 쿠키(Cookie) 사용 안내</h2>
              <p>본 사이트는 구글 애드센스(Google AdSense)를 통해 광고를 게재하며, 이를 위해 다음과 같이 쿠키를 사용합니다.</p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>쿠키의 사용:</strong> 구글을 포함한 제3자 제공업체는 사용자의 이전 웹사이트 방문 기록을 바탕으로 광고를 게재하기 위해 쿠키를 사용합니다.</li>
                <li><strong>광고 개인화:</strong> 구글의 광고 쿠키 사용을 통해 구글 및 파트너사는 본 사이트 및 인터넷상의 다른 사이트 방문 기록을 토대로 사용자에게 맞춤형 광고를 제공할 수 있습니다.</li>
                <li><strong>거부 방법:</strong> 사용자는 <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="underline text-sage-deep">구글 광고 설정</a>을 방문하여 맞춤설정 광고를 해제할 수 있습니다. 또는 <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer" className="underline text-sage-deep">www.aboutads.info</a>를 방문하여 제3자 제공업체의 맞춤설정 광고용 쿠키 사용을 차단할 수 있습니다.</li>
              </ul>

              <h2 className="text-xl font-semibold text-ink mt-8">4. 개인정보의 보유 및 이용기간</h2>
              <p>AI 도구의 새 대화를 누르면 현재 브라우저에서 이전 대화의 연결을 해제합니다. 브라우저의 사이트 데이터에서 저장된 키를 지울 수 있습니다. 서버에 전송된 대화는 브라우저 저장 정보와 별도로 처리됩니다.</p>
            </>
          ) : (
            <>
              <p>This Privacy Policy describes how Montessori (&apos;we&apos;, &apos;us&apos;, or &apos;our&apos;) collects, uses, and shares your personal information when you visit our website.</p>
              
              <h2 className="text-xl font-semibold text-ink mt-8">1. Information We Collect</h2>
              <p>We may collect the following information when you use our contact form:</p>
              <ul className="list-disc pl-5">
                <li>Name, Email address, Message content</li>
              </ul>

              <h2 className="text-xl font-semibold text-ink mt-8">2. How We Use Your Information</h2>
              <p>We use the information we collect to:</p>
              <ul className="list-disc pl-5">
                <li>Respond to your inquiries and provide customer support</li>
              </ul>

              <h2 className="text-xl font-semibold text-ink mt-8">3. Advertising and Cookies</h2>
              <p>This website uses Google AdSense to serve advertisements. Here is how cookies are used in this process:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Third-party Vendors:</strong> Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to your website or other websites.</li>
                <li><strong>Personalized Advertising:</strong> Google&apos;s use of advertising cookies enables it and its partners to serve ads to your users based on their visit to your sites and/or other sites on the Internet.</li>
                <li><strong>Opt-out:</strong> Users may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="underline text-sage-deep">Ads Settings</a>. Alternatively, you can opt out of a third-party vendor&apos;s use of cookies for personalized advertising by visiting <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer" className="underline text-sage-deep">www.aboutads.info</a>.</li>
              </ul>

              <h2 className="text-xl font-semibold text-ink mt-8">4. Data Retention</h2>
              <p>We will retain your personal information only for as long as is necessary for the purposes set out in this Privacy Policy.</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
