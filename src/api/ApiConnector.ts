import type {
  CreatePostInput,
  EditPostInput,
  Page,
  PageRequest,
  Post,
  PostId,
} from './types'

export interface PostsConnector {
  index(request?: PageRequest): Promise<Page<Post>>
  show(id: PostId): Promise<Post>
  create(input: CreatePostInput): Promise<Post>
  edit(id: PostId, input: EditPostInput): Promise<Post>
  delete(id: PostId): Promise<void>
}

/**
 * A backend implementation. One connector exists per supported backend type;
 * the active one is chosen from `VITE_BACKEND_TYPE` in `@/api`.
 */
export interface ApiConnector {
  readonly name: string
  readonly posts: PostsConnector
}
