/** Base class for every error a connector raises. */
export class ApiError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = new.target.name
  }
}

export class NotFoundError extends ApiError {}

export class NotImplementedError extends ApiError {}
