import { MDXRemote } from "next-mdx-remote/rsc"
import Image from "next/image"
import Link from "next/link"
import remarkGfm from "remark-gfm"
import ArticleAnalytics from "@/components/ArticleAnalytics"
import AuthorBio from "@/components/AuthorBio"
import { BlogPostCard } from "@/components/BlogPostCard"
import DefinitionFaq from "@/components/DefinitionFaq"
import DefinitionLead from "@/components/DefinitionLead"
import JsonLd from "@/components/JsonLd"
import { mdxComponents } from "@/components/MdxComponents"
import TableOfContents from "@/components/TableOfContents"
import { MATERIALS } from "@/features/experience/materials"
import { blogAges, blogTopics } from "@/lib/blog"
import { getDefinition } from "@/lib/definitions"
import { createPageMetadata } from "@/lib/metadata"
import { getAllPostIds, getPostData, getRelatedPosts, getSortedPostsData } from "@/lib/posts"
import { articleJsonLd, breadcrumbJsonLd, definedTermJsonLd, faqPageJsonLd } from "@/lib/structured-data"
import { extractHeadings } from "@/lib/toc"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const post = await getPostData(slug)
  return createPageMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${slug}/`,
    image: post.image,
    openGraph: {
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.dateModified,
    },
  })
}

export function generateStaticParams() {
  return getAllPostIds().map(({ params }) => params)
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params
  const post = await getPostData(slug)
  const related = getRelatedPosts(post, getSortedPostsData())
  const definition = getDefinition(slug)
  const material = MATERIALS.find(item => item.slug === post.nextMaterial)
  const ages = blogAges.filter(age => post.ageBands?.includes(age.id)).map(age => age.label)
  const topic = blogTopics.find(item => item.id === post.topic)?.label
  const headings = extractHeadings(post.content || "")
  const path = `/blog/${slug}/`
  const structuredData = [
    articleJsonLd(post),
    breadcrumbJsonLd([{ name: "홈", path: "/" }, { name: "글 찾기", path: "/blog/" }, { name: post.title, path }]),
    ...(definition ? [definedTermJsonLd(definition), faqPageJsonLd(definition.faq, path)] : []),
  ]

  return (
    <>
      <JsonLd data={structuredData} />
      <article className="mx-auto max-w-6xl px-4 pb-14 pt-24 sm:px-6 sm:pt-28 lg:px-8">
        <ArticleAnalytics slug={post.id} title={post.title} date={post.date} />
        <header className="mb-8 max-w-4xl">
          <nav aria-label="글 경로" className="mb-3 flex flex-wrap gap-2 text-sm text-sage-deep">
            <Link href="/">홈</Link><span aria-hidden>›</span><Link href="/blog/">글 찾기</Link>
            {topic && <><span aria-hidden>›</span><span>{topic}</span></>}
          </nav>
          {ages.length > 0 && <p className="mb-2 text-sm font-semibold text-sage-deep">{ages.join(" · ")}</p>}
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-pine sm:text-4xl lg:text-5xl">{post.title}</h1>
          <p className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-sm text-ink/65">
            <span>게시 <time dateTime={post.date}>{post.date}</time></span>
            {post.dateModified && <span>개정 <time dateTime={post.dateModified}>{post.dateModified}</time></span>}
          </p>
        </header>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_14rem] lg:gap-10">
          <div className="min-w-0">
            <p className="mb-5 rounded-r-lg border-l-4 border-sage bg-moss-light/40 p-4 text-lg leading-relaxed text-pine">{post.description}</p>
            <TableOfContents items={headings} className="lg:hidden" />
            <DefinitionLead slug={slug} className="mb-6" />
            {post.image && (
              <figure className="relative mb-8 aspect-[16/9] overflow-hidden rounded-xl bg-linen">
                <Image src={post.image} alt={post.imageAlt || ""} fill preload sizes="(min-width: 1024px) 720px, 100vw" className="object-cover" />
              </figure>
            )}
            <div id="blog-post-body" className="prose prose-neutral max-w-none prose-headings:scroll-mt-24 prose-headings:font-display prose-headings:font-semibold prose-headings:text-ink prose-a:text-sage-deep">
              <MDXRemote source={post.content || ""} components={mdxComponents} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
            </div>
            {material && (
              <aside className="my-8 rounded-xl border border-sage/25 bg-moss-light/35 p-4">
                <h2 className="font-display text-lg font-semibold">다음으로 해볼 활동</h2>
                <Link href={`/experience/${material.slug}/`} data-next-content={material.slug} data-position="material" className="inline-flex min-h-11 items-center text-sm font-semibold text-sage-deep underline underline-offset-4">
                  {material.name} 교구 가이드 →
                </Link>
              </aside>
            )}
            <DefinitionFaq slug={slug} />
            <AuthorBio />
          </div>
          <TableOfContents items={headings} expanded className="!hidden lg:!block lg:sticky lg:top-24" />
        </div>
        <section aria-labelledby="related-title" className="border-t border-ink/10 pt-7">
          <h2 id="related-title" className="mb-4 font-display text-2xl font-bold text-pine">이어서 읽을 글</h2>
          {related.length > 0
            ? <div className="grid gap-4 sm:grid-cols-3">{related.map(item => <BlogPostCard key={item.id} post={item} heading="h3" related />)}</div>
            : <Link className="inline-flex min-h-11 items-center text-sage-deep underline underline-offset-4" href="/blog/">전체 글에서 찾아보기</Link>}
        </section>
      </article>
    </>
  )
}
