import type { ApiConnector, PostsConnector } from '../../ApiConnector'
import { NotImplementedError } from '../../errors'
import type {
  CreatePostInput,
  EditPostInput,
  Page,
  PageRequest,
  Post,
  PostId,
} from '../../types'

// TODO: implement the HTTP calls to the Spring backend here, and map Spring's
// responses onto our `Post`/`Page` types (e.g. in a `mappers.ts` next to this file).
export class SpringPostsConnector implements PostsConnector {
  async index(_request?: PageRequest): Promise<Page<Post>> {
    throw new NotImplementedError('Spring: posts.index')
  }

  async show(_id: PostId): Promise<Post> {
    throw new NotImplementedError('Spring: posts.show')
  }

  async create(_input: CreatePostInput): Promise<Post> {
    throw new NotImplementedError('Spring: posts.create')
  }

  async edit(_id: PostId, _input: EditPostInput): Promise<Post> {
    throw new NotImplementedError('Spring: posts.edit')
  }

  async delete(_id: PostId): Promise<void> {
    throw new NotImplementedError('Spring: posts.delete')
  }
}

export class SpringConnector implements ApiConnector {
  readonly name = 'Spring'
  readonly posts: PostsConnector = new SpringPostsConnector()
}
