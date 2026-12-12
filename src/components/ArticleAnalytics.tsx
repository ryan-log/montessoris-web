"use client"

import { useEffect, useRef } from "react"
import { trackBlogNextClick, trackBlogRead, trackBlogView } from "@/lib/analytics"

const DWELL_MS = 45_000

export default function ArticleAnalytics({ slug, title, date }: {
  slug: string
  title: string
  date?: string
}) {
  const view = useRef<{ slug: string; read: boolean; nextLinks: Set<string> }>(null)

  useEffect(() => {
    const body = document.getElementById("blog-post-body")
    const article = body?.closest("article")
    if (!body || !article) return

    if (view.current?.slug !== slug) {
      view.current = { slug, read: false, nextLinks: new Set() }
      trackBlogView(slug, title, date)
    }
    const visit = view.current
    let elapsed = 0
    let visibleSince: number | undefined
    let timer: ReturnType<typeof setTimeout> | undefined

    function measure(fromScroll = false) {
      clearTimeout(timer)
      if (visit.read || !body) return

      const now = performance.now()
      if (visibleSince !== undefined) elapsed += now - visibleSince
      visibleSince = undefined
      if (document.visibilityState !== "visible") return

      const rect = body.getBoundingClientRect()
      if (rect.height <= 0 || rect.bottom <= 0 || rect.top >= window.innerHeight) return
      const fraction = (window.innerHeight - rect.top) / rect.height
      const reason = fromScroll && fraction >= 0.6 ? "scroll" : elapsed >= DWELL_MS ? "dwell" : null
      if (reason) {
        visit.read = true
        trackBlogRead(slug, title, reason)
        return
      }

      visibleSince = now
      timer = setTimeout(measure, DWELL_MS - elapsed)
    }

    function onScroll() {
      measure(true)
    }

    function onVisibilityChange() {
      measure()
    }

    function onNext(event: MouseEvent) {
      const link = event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>("a[data-next-content]")
        : null
      const destination = link?.dataset.nextContent
      const position = link?.dataset.position
      if (!destination || (position !== "related" && position !== "material")) return
      const key = `${position}:${destination}`
      if (visit.nextLinks.has(key)) return
      visit.nextLinks.add(key)
      trackBlogNextClick(slug, destination, position)
    }

    measure()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onVisibilityChange)
    document.addEventListener("visibilitychange", onVisibilityChange)
    article.addEventListener("click", onNext)

    return () => {
      clearTimeout(timer)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onVisibilityChange)
      document.removeEventListener("visibilitychange", onVisibilityChange)
      article.removeEventListener("click", onNext)
    }
  }, [slug, title, date])

  return null
}
