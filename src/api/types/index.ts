/**
 * Backend-agnostic domain types.
 *
 * These describe what the frontend works with, not what any particular backend
 * returns. Each connector is responsible for mapping its backend's payloads onto
 * these types.
 */
export type * from './pagination'
export type * from './post'
