export interface PageRequest {
  /** 1-based page number. */
  page?: number
  perPage?: number
}

export interface Page<T> {
  items: T[]
  page: number
  perPage: number
  total: number
}
