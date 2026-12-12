"use client"

import { useSearchParams } from "next/navigation"
import { useSyncExternalStore } from "react"
import { BlogPostCard } from "@/components/BlogPostCard"
import { blogAges, blogTopics } from "@/lib/blog"
import type { PostData } from "@/lib/posts"

const normalize = (value: string) => value.normalize("NFKC").toLowerCase().trim()
const queryEvent = "montessoris-blog-query"

function subscribeQuery(callback: () => void) {
  window.addEventListener("popstate", callback)
  window.addEventListener(queryEvent, callback)
  return () => {
    window.removeEventListener("popstate", callback)
    window.removeEventListener(queryEvent, callback)
  }
}

function readQuery() {
  const value: unknown = window.history.state?.blogQuery
  return typeof value === "string" ? value.slice(0, 120) : ""
}

function setHistory(url: string, query: string) {
  window.history.replaceState({ blogQuery: query }, "", url)
  window.dispatchEvent(new Event(queryEvent))
}

export function BlogGrid({ posts }: { posts: PostData[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map(post => <BlogPostCard key={post.id} post={post} />)}
    </div>
  )
}

export function BlogFilters({ posts }: { posts: PostData[] }) {
  const params = useSearchParams()
  const requestedAge = params.get("age")
  const requestedTopic = params.get("topic")
  const age = blogAges.some(item => item.id === requestedAge) ? requestedAge : ""
  const topic = blogTopics.some(item => item.id === requestedTopic) ? requestedTopic : ""
  const query = useSyncExternalStore(subscribeQuery, readQuery, () => "")
  const terms = normalize(query).split(/\s+/).filter(Boolean)
  const matching = posts.filter(post =>
    (!age || post.ageBands?.some(band => band === age))
    && (!topic || post.topic === topic)
    && terms.every(term => normalize(`${post.title} ${post.description}`).includes(term))
  )

  function setFilter(key: "age" | "topic", value: string) {
    const updated = new URLSearchParams(window.location.search)
    if (value) updated.set(key, value)
    else updated.delete(key)
    const suffix = updated.toString()
    setHistory(suffix ? `/blog/?${suffix}` : "/blog/", query)
  }

  function reset() {
    setHistory("/blog/", "")
    document.getElementById("blog-query")?.focus()
  }

  return (
    <>
      <div className="space-y-4 rounded-2xl border border-ink/10 bg-moss-light/30 p-4 sm:p-6">
        <div>
          <label htmlFor="blog-query" className="mb-1 block font-semibold text-pine">제목이나 질문으로 찾기</label>
          <input id="blog-query" type="search" value={query} maxLength={120} onChange={event => setHistory(window.location.href, event.currentTarget.value)}
            placeholder="예: 분홍탑, 옷장, 말소리" className="min-h-11 w-full max-w-lg rounded-lg border border-sage/50 bg-white px-3" />
        </div>
        <FilterGroup label="연령" options={blogAges} selected={age ?? ""} onSelect={value => setFilter("age", value)} />
        <FilterGroup label="주제" options={blogTopics} selected={topic ?? ""} onSelect={value => setFilter("topic", value)} />
      </div>
      <div className="my-3 flex items-center justify-between">
        <p role="status" className="text-sm text-ink/75">글 {matching.length}편</p>
        <button type="button" onClick={reset} className="min-h-11 text-sm font-semibold text-sage-deep underline underline-offset-4">필터 초기화</button>
      </div>
      {matching.length
        ? <BlogGrid posts={matching} />
        : <p className="rounded-xl border border-dashed border-sage/50 p-6 text-ink/80">조건에 맞는 글이 없어요. 다른 연령이나 주제를 골라보세요.</p>}
    </>
  )
}

function FilterGroup({ label, options, selected, onSelect }: {
  label: string
  options: readonly { id: string; label: string }[]
  selected: string
  onSelect: (value: string) => void
}) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-semibold text-pine">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {[{ id: "", label: "전체" }, ...options].map(option => (
          <button key={option.id} type="button" aria-pressed={selected === option.id}
            onClick={() => onSelect(option.id)}
            className={`min-h-11 rounded-full border px-3 text-sm font-semibold ${selected === option.id ? "border-pine bg-pine text-white" : "border-sage/40 bg-white text-pine"}`}>
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
