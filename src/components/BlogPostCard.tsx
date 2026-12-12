import Image from "next/image"
import Link from "next/link"
import { blogTopics } from "@/lib/blog"
import type { PostData } from "@/lib/posts"

export function BlogPostCard({ post, heading: Heading = "h2", related = false }: {
  post: PostData
  heading?: "h2" | "h3"
  related?: boolean
}) {
  const topic = blogTopics.find(item => item.id === post.topic)?.label
  return (
    <Link
      href={`/blog/${post.id}/`}
      data-next-content={related ? post.id : undefined}
      data-position={related ? "related" : undefined}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-ink/10 bg-white transition-colors hover:border-sage-deep"
    >
      {post.image && (
        <div className="relative aspect-[16/9] w-full bg-linen">
          <Image src={post.image} alt={post.imageAlt || ""} fill loading="lazy"
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="text-xs font-semibold text-sage-deep">{topic && <span>{topic} · </span>}<time dateTime={post.date}>{post.date}</time></p>
        <Heading className="font-display text-xl font-semibold tracking-tight text-pine">
          {post.title}
        </Heading>
        <p className="text-sm leading-relaxed text-ink/75">{post.description}</p>
        <span className="mt-auto pt-2 text-sm font-semibold text-sage-deep" aria-hidden="true">글 읽기 →</span>
      </div>
    </Link>
  )
}
