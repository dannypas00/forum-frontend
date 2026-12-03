/** Base class for every error a connector raises. */
export class ApiError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = new.target.name
  }
}

export class NotFoundError extends ApiError {}

export class NotImplementedError extends ApiError {}

/** The backend answered with an unsuccessful HTTP status. */
export class HttpError extends ApiError {
  constructor(
    readonly status: number,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options)
  }
}
