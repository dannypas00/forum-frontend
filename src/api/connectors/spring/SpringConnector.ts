import type { ApiConnector, PostsConnector } from '../../ApiConnector'
import type { CreatePostInput, EditPostInput, Page, PageRequest, Post, PostId } from '../../types'
import { toCreateRequest, toPathId, toPost, toUpdateRequest } from './mappers'
import { SpringClient, type SpringClientOptions } from './SpringClient'
import type { SpringPost } from './types'

const POSTS = '/api/v1/posts/'

export class SpringPostsConnector implements PostsConnector {
  constructor(private readonly client: SpringClient) {}

  /**
   * The backend doesn't paginate yet and returns every post, so the request is
   * ignored and everything comes back as a single page.
   */
  async index(_request?: PageRequest): Promise<Page<Post>> {
    const posts = ((await this.client.get<SpringPost[] | null>(POSTS)) ?? []).map(toPost)
    return { items: posts, page: 1, perPage: posts.length, total: posts.length }
  }

  async show(id: PostId): Promise<Post> {
    return toPost(await this.client.get<SpringPost>(`${POSTS}${toPathId(id)}`))
  }

  async create(input: CreatePostInput): Promise<Post> {
    return toPost(await this.client.post<SpringPost>(POSTS, toCreateRequest(input)))
  }

  async edit(id: PostId, input: EditPostInput): Promise<Post> {
    return toPost(
      await this.client.put<SpringPost>(`${POSTS}${toPathId(id)}`, toUpdateRequest(input)),
    )
  }

  async delete(id: PostId): Promise<void> {
    await this.client.delete<unknown>(`${POSTS}${toPathId(id)}`)
  }
}

function optionsFromEnv(): SpringClientOptions {
  const env = import.meta.env
  return {
    baseUrl: env.VITE_SPRING_BASE_URL,
    username: env.VITE_SPRING_USERNAME,
    password: env.VITE_SPRING_PASSWORD,
  }
}

export class SpringConnector implements ApiConnector {
  readonly name = 'Spring'
  readonly posts: PostsConnector

  constructor(options: SpringClientOptions = optionsFromEnv()) {
    this.posts = new SpringPostsConnector(new SpringClient(options))
  }
}
