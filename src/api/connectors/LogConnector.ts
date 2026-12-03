import type { ApiConnector, PostsConnector } from '../ApiConnector'
import { NotFoundError } from '../errors'
import type {
  CreatePostInput,
  EditPostInput,
  Page,
  PageRequest,
  Post,
  PostId,
} from '../types'

function log(action: string, data: unknown): void {
  console.log(`[api:log] posts.${action}`, data)
}

/** Posts connector that logs every request and returns synthesized data. */
export class LogPostsConnector implements PostsConnector {
  async index(request: PageRequest = {}): Promise<Page<Post>> {
    log('index', { ...request })
    return {
      items: [],
      page: request.page ?? 1,
      perPage: request.perPage ?? 20,
      total: 0,
    }
  }

  async show(id: PostId): Promise<Post> {
    log('show', { id })
    throw new NotFoundError(`Post ${id} not found (log connector stores nothing)`)
  }

  async create(input: CreatePostInput): Promise<Post> {
    log('create', { ...input })
    const now = new Date()
    return { id: crypto.randomUUID(), ...input, createdAt: now, updatedAt: now }
  }

  async edit(id: PostId, input: EditPostInput): Promise<Post> {
    log('edit', { id, ...input })
    const now = new Date()
    return {
      id,
      title: input.title ?? '',
      body: input.body ?? '',
      createdAt: now,
      updatedAt: now,
    }
  }

  async delete(id: PostId): Promise<void> {
    log('delete', { id })
  }
}

/** Used when no backend type is configured: logs every action instead of calling a backend. */
export class LogConnector implements ApiConnector {
  readonly name = 'log'
  readonly posts: PostsConnector = new LogPostsConnector()
}
