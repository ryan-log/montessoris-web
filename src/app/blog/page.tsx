import { Suspense } from "react"
import { BlogFilters, BlogGrid } from "@/components/BlogFilters"
import JsonLd from "@/components/JsonLd"
import { PageHeader } from "@/components/PageHeader"
import { createPageMetadata } from "@/lib/metadata"
import { getSortedPostsData } from "@/lib/posts"
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/structured-data"

const title = "몬테소리 교육 블로그"
const description = "0–6세 보호자를 위한 몬테소리 글을 연령과 주제로 찾아보세요. 준비된 환경, 교구 놀이, 언어와 일상 활동을 소개합니다."

export const metadata = createPageMetadata({ title, description, path: "/blog/" })

export default function BlogPage() {
  const posts = getSortedPostsData()
  return (
    <>
      <JsonLd data={[
        webPageJsonLd({ name: title, description, path: "/blog/" }),
        breadcrumbJsonLd([{ name: "홈", path: "/" }, { name: "글 찾기", path: "/blog/" }]),
      ]} />
      <div className="pt-16">
        <PageHeader title="글 찾기" subtitle="아이의 연령과 궁금한 주제로 읽을 글을 골라보세요." />
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
          <Suspense fallback={<BlogGrid posts={posts} />}>
            <BlogFilters posts={posts} />
          </Suspense>
        </div>
      </div>
    </>
  )
}
