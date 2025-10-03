class ApiResponse {
  public readonly statusCode: number;
  public readonly message: string;
  public readonly data: unknown;
  public readonly success: boolean;

  constructor(
    statusCode: number,
    message: string = "Success",
    data: unknown = {}
  ) {
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    this.success = statusCode < 400;
  }
}

export default ApiResponse;
