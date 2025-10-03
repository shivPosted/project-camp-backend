class ApiError extends Error {
  public readonly statusCode: number;
  public readonly errors: any;
  public readonly data: any;
  public readonly success: boolean = false;

  constructor(
    message: string,
    statusCode: number,
    errors: any = [],
    stack: any = "",
    data: any = null
  ) {
    super(message);
    this.statusCode = statusCode;
    this.data = data;
    this.errors = errors;

    //handling if stack is provided
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export default ApiError;
