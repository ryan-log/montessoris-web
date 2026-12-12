import Image from "next/image"
import Link from "next/link"
import JsonLd from "@/components/JsonLd"
import { BlogPostCard } from "@/components/BlogPostCard"
import { MATERIALS } from "@/features/experience/materials"
import { blogAges, blogTopics } from "@/lib/blog"
import { createPageMetadata } from "@/lib/metadata"
import { getLatestPostsData } from "@/lib/posts"
import { siteConfig } from "@/lib/site"
import { organizationJsonLd, websiteJsonLd } from "@/lib/structured-data"

export const metadata = createPageMetadata({
  title: "집에서 시작하는 몬테소리 교육",
  description: siteConfig.description,
  path: "/",
})

const ageStyles = ["bg-moss-light/45", "bg-linen", "bg-[#f2e8e4]"]
const primary = "inline-flex min-h-12 items-center rounded-lg bg-pine px-4 py-2 font-semibold text-white transition-colors hover:bg-sage-deep"
const secondary = "inline-flex min-h-12 items-center rounded-lg border border-sage/40 px-4 py-2 font-semibold text-pine transition-colors hover:bg-moss-light/30"

export default function Home() {
  const latestPosts = getLatestPostsData(3)
  return (
    <>
      <JsonLd data={[organizationJsonLd, websiteJsonLd]} />
      <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <section className="grid items-center gap-7 py-10 md:grid-cols-[.9fr_1.1fr] md:gap-12 lg:gap-20 lg:py-20" aria-labelledby="home-title">
          <div>
            <p className="mb-3 text-sm font-semibold text-sage-deep">0–6세 보호자를 위한 가이드</p>
            <h1 id="home-title" className="font-display text-4xl font-bold leading-tight tracking-tight text-pine sm:text-5xl lg:text-6xl">
              집에서 시작하는 <span className="block text-sage-deep">몬테소리</span>
            </h1>
            <p className="my-5 max-w-lg leading-relaxed text-ink/75">아이의 나이와 오늘의 고민에 맞춰 집에서 바로 해볼 수 있는 활동과 교구 가이드를 찾아보세요.</p>
            <div className="flex flex-wrap gap-2">
              <a className={primary} href="#age-guides">연령별 글 찾기</a>
              <Link className={secondary} href="/montessori/">몬테소리란?</Link>
            </div>
          </div>
          <Image src={siteConfig.ogImage} alt="낮은 나무 선반 앞에서 아이가 블록을 옮기는 가정 활동 공간"
            width={1250} height={782} preload sizes="(min-width: 768px) 55vw, 100vw"
            className="aspect-[8/5] w-full rounded-2xl object-cover" />
        </section>
        <section id="age-guides" className="scroll-mt-20 pb-12" aria-labelledby="age-title">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="age-title" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">우리 아이 연령으로 찾기</h2>
            <Link href="/blog/" className="py-2 text-sm font-semibold text-sage-deep underline underline-offset-4">전체 글 보기</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {blogAges.map((age, index) => (
              <Link key={age.id} href={`/blog/?age=${age.id}`} className={`block rounded-xl border border-ink/10 p-5 hover:border-sage-deep ${ageStyles[index]}`}>
                <h3 className="font-display text-xl font-bold text-pine">{age.label}</h3>
                <p className="mt-2 text-sm text-ink/75">{age.description}</p>
              </Link>
            ))}
          </div>
        </section>
        <section className="border-y border-ink/10 py-9" aria-labelledby="topic-title">
          <h2 id="topic-title" className="mb-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">오늘의 질문으로 찾기</h2>
          <ul className="flex flex-wrap gap-2">
            {blogTopics.map(topic => (
              <li key={topic.id}><Link className="inline-flex min-h-11 items-center rounded-full border border-sage/40 bg-white px-4 text-sm font-semibold text-pine hover:border-ink" href={`/blog/?topic=${topic.id}`}>{topic.label}</Link></li>
            ))}
          </ul>
        </section>
        <section className="py-12" aria-labelledby="materials-title">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="materials-title" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">교구가 궁금할 때</h2>
            <Link href="/experience/" className="py-2 text-sm font-semibold text-sage-deep underline underline-offset-4">교구 가이드</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {MATERIALS.map(item => (
              <Link key={item.slug} href={`/experience/${item.slug}/`} className="rounded-xl border border-ink/10 bg-white p-5 hover:border-sage-deep">
                <p className="text-xs font-semibold text-sage-deep">{item.eyebrow}</p>
                <h3 className="mt-2 font-display text-xl font-bold">{item.name}</h3>
                <p className="mt-2 text-sm text-ink/75">{item.concept} · 3D 체험</p>
              </Link>
            ))}
          </div>
        </section>
        <section className="pb-14 lg:pb-20" aria-labelledby="latest-title">
          <h2 id="latest-title" className="mb-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">최근 발행한 글</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {latestPosts.map(post => <BlogPostCard key={post.id} post={post} heading="h3" />)}
          </div>
        </section>
      </div>
    </>
  )
}
