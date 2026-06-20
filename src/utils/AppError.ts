// Convention: always wrap errors in AppError, never throw raw.
// Taught via MemForks on feat/auth — consumed by billing, auth, and every
// other module without the convention being re-documented anywhere.

export type ErrorCode =
  | "AUTH_INVALID_CREDENTIALS"
  | "AUTH_USER_NOT_FOUND"
  | "AUTH_SESSION_EXPIRED"
  | "AUTH_RATE_LIMITED"
  | "BILLING_PAYMENT_FAILED"
  | "BILLING_CARD_DECLINED"
  | "BILLING_INVOICE_NOT_FOUND"
  | "BILLING_SUBSCRIPTION_LAPSED"
  | "UNKNOWN";

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly statusCode: number;
  readonly context?: Record<string, unknown>;

  constructor(
    code: ErrorCode,
    message: string,
    statusCode = 500,
    context?: Record<string, unknown>
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
    this.context = context;
  }

  static isAppError(err: unknown): err is AppError {
    return err instanceof AppError;
  }

  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      statusCode: this.statusCode,
      context: this.context,
    };
  }
}

export function handleError(err: unknown): AppError {
  if (AppError.isAppError(err)) return err;
  const message = err instanceof Error ? err.message : "An unexpected error occurred.";
  return new AppError("UNKNOWN", message, 500);
}
