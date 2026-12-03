import type { CreatePostInput, EditPostInput, Post, PostId } from '../../types'
import type { SpringPost, SpringPostCreateRequest, SpringPostUpdateRequest } from './types'

export function toPost(post: SpringPost): Post {
  // The Spring `Post` has no timestamps, so `createdAt`/`updatedAt` stay unset.
  return {
    id: String(post.id),
    title: post.title,
    body: post.content,
  }
}

export function toCreateRequest(input: CreatePostInput): SpringPostCreateRequest {
  return { title: input.title, content: input.body }
}

/**
 * The backend reads both fields unconditionally (omitting one is a 500) and
 * treats an empty string as "leave unchanged", so unchanged fields go as `''`.
 */
export function toUpdateRequest(input: EditPostInput): SpringPostUpdateRequest {
  return { title: input.title ?? '', content: input.body ?? '' }
}

/** Spring ids are int64 path params; encode so a malformed id can't alter the path. */
export function toPathId(id: PostId): string {
  return encodeURIComponent(id)
}
