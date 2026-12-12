import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { z } from 'zod'
import { blogAges, blogTopics } from '@/lib/blog'
import { MATERIALS } from '@/features/experience/materials'

const postsDirectory = path.join(process.cwd(), 'src/posts')

const PostFrontmatterSchema = z.object({
  date: z.string(),
  title: z.string(),
  description: z.string(),
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  ageBands: z.array(z.enum(blogAges.map(age => age.id))).optional(),
  topic: z.enum(blogTopics.map(topic => topic.id)).optional(),
  relatedSlugs: z.array(z.string()).optional(),
  nextMaterial: z.enum(MATERIALS.map(material => material.slug)).optional(),
  dateModified: z.iso.date().optional(),
})

export type PostData = z.infer<typeof PostFrontmatterSchema> & {
  id: string
  content?: string
}

export function getSortedPostsData(): PostData[] {
  // Create directory if it doesn't exist
  if (!fs.existsSync(postsDirectory)) {
    return []
  }

  // Get file names under /posts
  const fileNames = fs.readdirSync(postsDirectory)
  const allPostsData = fileNames.filter(fileName => fileName.endsWith('.mdx') || fileName.endsWith('.md')).map((fileName) => {
    // Remove ".mdx" from file name to get id
    const id = fileName.replace(/\.mdx?$/, '')

    // Read markdown file as string
    const fullPath = path.join(postsDirectory, fileName)
    const fileContents = fs.readFileSync(fullPath, 'utf8')

    // Use gray-matter to parse the post metadata section
    const matterResult = matter(fileContents)
    
    // Validate frontmatter
    const validatedData = PostFrontmatterSchema.parse(matterResult.data)

    // Combine the data with the id
    return {
      id,
      ...validatedData,
    }
  })

  // Sort posts by date
  return allPostsData.sort((a, b) => {
    if (a.date < b.date) {
      return 1
    } else {
      return -1
    }
  })
}

export function getLatestPostsData(count: number = 3): PostData[] {
  const allPostsData = getSortedPostsData()
  return allPostsData.slice(0, count)
}

export function getRelatedPosts(post: PostData, posts: PostData[]): PostData[] {
  const byId = new Map(posts.map(candidate => [candidate.id, candidate]))
  const matchingTopic = post.topic
    ? posts.filter(candidate => candidate.topic === post.topic).map(candidate => candidate.id)
    : []
  const candidates = new Set([...(post.relatedSlugs ?? []), ...matchingTopic])
  candidates.delete(post.id)
  return [...candidates]
    .map(id => byId.get(id))
    .filter((candidate): candidate is PostData => candidate !== undefined)
    .slice(0, 3)
}

export function getAllPostIds() {
  if (!fs.existsSync(postsDirectory)) {
    return []
  }
  const fileNames = fs.readdirSync(postsDirectory)
  return fileNames.filter(fileName => fileName.endsWith('.mdx') || fileName.endsWith('.md')).map((fileName) => {
    return {
      params: {
        slug: fileName.replace(/\.mdx?$/, ''),
      },
    }
  })
}

export async function getPostData(id: string): Promise<PostData> {
  const fullPathMdx = path.join(postsDirectory, `${id}.mdx`)
  const fullPathMd = path.join(postsDirectory, `${id}.md`)

  let fullPath = fullPathMdx
  if (fs.existsSync(fullPathMd)) {
      fullPath = fullPathMd
  }

  const fileContents = fs.readFileSync(fullPath, 'utf8')

  // Use gray-matter to parse the post metadata section
  const matterResult = matter(fileContents)
  
  // Validate frontmatter
  const validatedData = PostFrontmatterSchema.parse(matterResult.data)

  // Combine the data with the id and content
  return {
    id,
    content: matterResult.content,
    ...validatedData,
  }
}
