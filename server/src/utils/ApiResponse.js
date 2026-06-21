/**
 * Standardized API Response Wrapper
 * ===================================
 * Ensures ALL successful API responses follow a consistent shape.
 * Frontend can rely on { success: true, data, message } for every endpoint.
 */

export class ApiResponse {
  /**
   * @param {number} statusCode - HTTP status code (200, 201, etc.)
   * @param {any} data - The response payload
   * @param {string} message - Optional success message
   */
  constructor(statusCode, data, message = 'Success') {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
  }

  /**
   * Factory for paginated list responses.
   * Includes pagination metadata for frontend infinite scroll / pagination.
   */
  static paginated(data, pagination, message = 'Success') {
    return {
      success: true,
      statusCode: 200,
      data,
      pagination,
      message,
    };
  }
}
