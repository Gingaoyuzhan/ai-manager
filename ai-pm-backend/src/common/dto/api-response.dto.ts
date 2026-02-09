// 统一API响应格式
export class ApiResponse<T> {
  success: boolean;
  code: number;
  message: string;
  data: T | null;
  timestamp: string;

  constructor(code: number, message: string, data: T | null) {
    this.success = code >= 200 && code < 300;
    this.code = code;
    this.message = message;
    this.data = data;
    this.timestamp = new Date().toISOString();
  }

  static success<T>(data: T, message = 'success'): ApiResponse<T> {
    return new ApiResponse(200, message, data);
  }

  static error<T = null>(message: string, code = 500, data: T | null = null): ApiResponse<T> {
    return new ApiResponse(code, message, data);
  }
}
