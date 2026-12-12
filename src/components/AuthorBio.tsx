import { defaultAuthor } from "@/lib/author"

export default function AuthorBio() {
  return (
    <section aria-labelledby="article-author" className="my-8 rounded-xl border border-ink/10 bg-linen/40 p-5">
      <h2 id="article-author" className="font-display font-semibold text-pine">글을 엮은 곳</h2>
      <p className="mt-2 text-sm text-ink/75">{defaultAuthor.name} · montessoris.net</p>
    </section>
  )
}
