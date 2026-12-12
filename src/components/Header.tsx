"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { isChromelessPath } from "@/lib/routes"

const navigation = [
  { href: "/", label: "홈" },
  { href: "/blog/", label: "글 찾기" },
  { href: "/experience/", label: "교구 가이드" },
]

export default function Header() {
  const pathname = usePathname()
  if (isChromelessPath(pathname)) return null
  const path = pathname?.replace(/\/$/, "") || "/"

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-ink/10 bg-paper/95 backdrop-blur-md">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-10 focus:bg-white focus:p-3">
        본문으로 건너뛰기
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex min-h-11 items-center whitespace-nowrap font-display text-xl font-bold tracking-tight text-pine">
          몬테소리
        </Link>
        <nav aria-label="주 메뉴" className="flex items-center gap-2 sm:gap-7">
          {navigation.map(({ href, label }) => {
            const base = href.replace(/\/$/, "") || "/"
            const active = path === base || (base !== "/" && path.startsWith(`${base}/`))
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "location" : undefined}
                className={`inline-flex min-h-11 items-center whitespace-nowrap px-1 text-sm font-semibold transition-colors hover:text-pine sm:px-2 ${active ? "text-pine underline underline-offset-8" : "text-ink/75"}`}
              >
                {label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
