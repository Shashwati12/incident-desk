/** An error we expect and want to show to the API client. */
export class AppError extends Error {
  constructor(statusCode, message, fields) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.fields = fields;
  }
}
