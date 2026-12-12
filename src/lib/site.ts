export const siteConfig = {
  name: "몬테소리",
  alternateName: "montessoris.net",
  url: "https://montessoris.net",
  description:
    "0–6세 보호자를 위한 몬테소리 교육 블로그. 연령과 주제별로 가정 활동, 준비된 환경, 교구 사용법을 찾아보세요.",
  ogImage: "/images/blog/prepared-home.webp",
  locale: "ko_KR",
  language: "ko-KR",
  // 검색엔진 소유확인 토큰: 등록 후 발급받은 값을 채우면 자동으로 <meta>가 출력된다.
  verification: {
    google: "", // Google Search Console
    naver: "ca09bbfa2269181a0351ef541e4c00135b2265f5", // 네이버 서치어드바이저
  },
}

export function absoluteUrl(path = "/") {
  return new URL(path, siteConfig.url).toString()
}
