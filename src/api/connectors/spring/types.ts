/**
 * Payloads of the Spring backend, as described by its OpenAPI spec
 * (`/v3/api-docs`). These are wire types only; map them with `./mappers`.
 */

/** `#/components/schemas/Post` */
export interface SpringPost {
  /** int64 */
  id: number
  title: string
  /** Post body as HTML. */
  content: string
}

/** `#/components/schemas/PostCreateRequest` — both fields required and non-blank. */
export interface SpringPostCreateRequest {
  title: string
  content: string
}

/** `#/components/schemas/PostUpdateRequest` — an empty string leaves the field unchanged. */
export interface SpringPostUpdateRequest {
  title: string
  content: string
}
