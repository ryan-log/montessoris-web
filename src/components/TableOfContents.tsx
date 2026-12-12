import type { TocItem } from "@/lib/toc"

export default function TableOfContents({ items, className = "", expanded }: {
  items: TocItem[]
  className?: string
  expanded?: boolean
}) {
  if (items.length < 2) return null

  return (
    <details open={expanded} className={`mb-4 rounded-xl border border-ink/10 bg-linen/50 px-4 ${className}`}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold text-pine">
        <span aria-hidden="true">▾</span> 이 글에서
      </summary>
      <nav aria-label="글 목차" className="border-t border-ink/10 pb-3 pt-2">
        <ol className="space-y-1 text-sm">
          {items.map((item, idx) => (
            <li key={`${item.id}-${idx}`} className={item.level === 3 ? "pl-4 text-ink/75" : "font-medium"}>
              <a href={`#${item.id}`} className="inline-flex min-h-8 items-center hover:text-sage-deep hover:underline">
                {item.text}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </details>
  )
}
