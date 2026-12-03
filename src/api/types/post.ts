export type PostId = string

export interface Post {
  id: PostId
  title: string
  /** Post body as HTML. */
  body: string
  /** Unset when the backend doesn't track timestamps (e.g. Spring). */
  createdAt?: Date
  updatedAt?: Date
}

export interface CreatePostInput {
  title: string
  /** HTML produced by the rich text editor. */
  body: string
}

export type EditPostInput = Partial<CreatePostInput>
