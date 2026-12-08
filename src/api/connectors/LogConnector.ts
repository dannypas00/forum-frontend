import type { ApiConnector, PostsConnector } from '../ApiConnector'
import { NotFoundError } from '../errors'
import type { CreatePostInput, EditPostInput, Page, PageRequest, Post, PostId } from '../types'

function log(action: string, data: unknown): void {
  console.log(`[api:log] posts.${action}`, data)
}

/**
 * Posts connector that logs every request and keeps posts in memory, so the
 * app is usable without a backend. Everything is lost on reload.
 */
export class LogPostsConnector implements PostsConnector {
  private readonly posts = new Map<PostId, Post>()

  async index(request: PageRequest = {}): Promise<Page<Post>> {
    log('index', { ...request })
    // Like the Spring backend for now: no pagination, every post on one page.
    const posts = [...this.posts.values()].map((post) => ({ ...post }))
    return { items: posts, page: 1, perPage: posts.length, total: posts.length }
  }

  async show(id: PostId): Promise<Post> {
    log('show', { id })
    return { ...this.find(id) }
  }

  async create(input: CreatePostInput): Promise<Post> {
    log('create', { ...input })
    const now = new Date()
    const post: Post = { id: crypto.randomUUID(), ...input, createdAt: now, updatedAt: now }
    this.posts.set(post.id, post)
    return { ...post }
  }

  async edit(id: PostId, input: EditPostInput): Promise<Post> {
    log('edit', { id, ...input })
    const post: Post = { ...this.find(id), ...input, updatedAt: new Date() }
    this.posts.set(id, post)
    return { ...post }
  }

  async delete(id: PostId): Promise<void> {
    log('delete', { id })
    this.posts.delete(id)
  }

  private find(id: PostId): Post {
    const post = this.posts.get(id)
    if (!post) throw new NotFoundError(`Post ${id} not found (log connector keeps posts in memory)`)
    return post
  }
}

/** Used when no backend type is configured: logs every action and keeps posts in memory. */
export class LogConnector implements ApiConnector {
  readonly name = 'log'
  readonly posts: PostsConnector = new LogPostsConnector()
}
