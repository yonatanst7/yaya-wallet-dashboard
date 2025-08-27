import CryptoJS from 'crypto-js';

/**
 * YaYa Wallet API Authentication Handler
 * Implements HMAC-SHA256 signing for secure API communication
 */
class YaYaAPIAuth {
  private readonly apiKey: string;
  private readonly apiSecret: string;
  private readonly baseUrl: string;
  private readonly DEFAULT_BASE_URL = 'https://sandbox.yayawallet.com';

  constructor() {
    // Load API credentials from environment
    this.apiKey = process.env.REACT_APP_YAYA_API_KEY || '';
    this.apiSecret = process.env.REACT_APP_YAYA_API_SECRET || '';
    this.baseUrl = process.env.REACT_APP_YAYA_BASE_URL || this.DEFAULT_BASE_URL;
    
    // Validate credentials
    this.validateCredentials();
  }

  /**
   * Validates API credentials and logs warning if missing
   */
  private validateCredentials(): void {
    if (!this.apiKey || !this.apiSecret) {
      console.warn('YaYa API credentials not configured. Using mock data fallback.');
    }
  }

  /**
   * Generates HMAC-SHA256 signature for API request authentication
   * @param timestamp - Unix timestamp
   * @param method - HTTP method
   * @param endpoint - API endpoint path
   * @param body - Request body (optional)
   * @returns Hex-encoded signature string
   */
  private generateSignature(
    timestamp: number, 
    method: string, 
    endpoint: string, 
    body?: any
  ): string {
    // Construct payload according to YaYa API specification
    const bodyString = body ? JSON.stringify(body) : '';
    const signedPayload = `${timestamp}${method.toUpperCase()}${endpoint}${bodyString}`;
    
    // Generate HMAC-SHA256 signature
    const signature = CryptoJS.HmacSHA256(signedPayload, this.apiSecret);
    return signature.toString(CryptoJS.enc.Hex);
  }

  /**
   * Generates authentication headers for YaYa API requests
   * @param method - HTTP method
   * @param endpoint - API endpoint path
   * @param body - Request body (optional)
   * @returns Headers object with authentication credentials
   */
  private getAuthHeaders(
    method: string, 
    endpoint: string, 
    body?: any
  ): Record<string, string> {
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = this.generateSignature(timestamp, method, endpoint, body);
    
    return {
      'YAYA-API-KEY': this.apiKey,
      'YAYA-SIGNATURE': signature,
      'YAYA-TIMESTAMP': timestamp.toString(),
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
  }

  /**
   * Makes authenticated request to YaYa API
   * @param method - HTTP method
   * @param endpoint - API endpoint path
   * @param body - Request body (optional)
   * @param queryParams - Query parameters (optional)
   * @returns Promise with API response data
   * @throws Error if request fails
   */
  async makeRequest(
    method: string,
    endpoint: string,
    body?: any,
    queryParams?: Record<string, string>
  ): Promise<any> {
    // Build full URL with query parameters
    const url = this.buildUrl(endpoint, queryParams);
    
    // Get authentication headers
    const headers = this.getAuthHeaders(method, endpoint, body);

    try {
      // Execute API request
      const response = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });

      // Handle response errors
      if (!response.ok) {
        await this.handleApiError(response);
      }

      // Parse and return JSON response
      return await response.json();
    } catch (error) {
      console.error('YaYa API request failed:', {
        method,
        endpoint,
        error
      });
      throw error;
    }
  }

  /**
   * Builds complete URL with query parameters
   */
  private buildUrl(endpoint: string, queryParams?: Record<string, string>): string {
    const url = new URL(endpoint, this.baseUrl);
    
    if (queryParams) {
      Object.entries(queryParams).forEach(([key, value]) => {
        url.searchParams.append(key, value);
      });
    }
    
    return url.toString();
  }

  /**
   * Handles API error responses
   */
  private async handleApiError(response: Response): Promise<never> {
    let errorMessage = `API request failed: ${response.status} ${response.statusText}`;
    
    try {
      const errorData = await response.json();
      if (errorData.message) {
        errorMessage = `${errorMessage} - ${errorData.message}`;
      }
    } catch {
      // Ignore JSON parse errors for error response
    }
    
    throw new Error(errorMessage);
  }
}

export default YaYaAPIAuth;
