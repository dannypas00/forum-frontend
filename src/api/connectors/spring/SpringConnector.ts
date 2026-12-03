import type { ApiConnector, PostsConnector } from '../../ApiConnector'
import type {
  CreatePostInput,
  EditPostInput,
  Page,
  PageRequest,
  Post,
  PostId,
} from '../../types'
import { toCreateRequest, toPathId, toPost, toUpdateRequest } from './mappers'
import { SpringClient, type SpringClientOptions } from './SpringClient'
import type { SpringPost } from './types'

const POSTS = '/api/v1/posts/'
const DEFAULT_PER_PAGE = 20

export class SpringPostsConnector implements PostsConnector {
  constructor(private readonly client: SpringClient) {}

  /** The backend returns every post at once, so pagination happens here. */
  async index(request: PageRequest = {}): Promise<Page<Post>> {
    const page = Math.max(1, Math.floor(request.page ?? 1))
    const perPage = Math.max(1, Math.floor(request.perPage ?? DEFAULT_PER_PAGE))
    const posts = (await this.client.get<SpringPost[] | null>(POSTS)) ?? []
    const start = (page - 1) * perPage
    return {
      items: posts.slice(start, start + perPage).map(toPost),
      page,
      perPage,
      total: posts.length,
    }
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
