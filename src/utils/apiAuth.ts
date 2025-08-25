import CryptoJS from 'crypto-js';

interface AuthHeaders {
  'YAYA-API-KEY': string;
  'YAYA-API-TIMESTAMP': string;
  'YAYA-API-SIGN': string;
  'Content-Type': string;
}

class YaYaAPIAuth {
  private apiKey: string;
  private apiSecret: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.REACT_APP_YAYA_API_KEY || '';
    this.apiSecret = process.env.REACT_APP_YAYA_API_SECRET || '';
    this.baseUrl = process.env.REACT_APP_YAYA_BASE_URL || '';

    if (!this.apiKey || !this.apiSecret) {
      console.error('API credentials not found in environment variables');
    }
  }

  private generateSignature(
    timestamp: string,
    method: string,
    endpoint: string,
    body: string = ''
  ): string {
    // Create the pre-hash string: timestamp + method + endpoint + body
    const preHashString = timestamp + method.toUpperCase() + endpoint + body;
    
    // Create HMAC-SHA256 hash
    const hash = CryptoJS.HmacSHA256(preHashString, this.apiSecret);
    
    // Convert to base64
    const signature = CryptoJS.enc.Base64.stringify(hash);
    
    return signature;
  }

  getAuthHeaders(method: string, endpoint: string, body?: any): AuthHeaders {
    const timestamp = Date.now().toString();
    const bodyString = body ? JSON.stringify(body) : '';
    
    const signature = this.generateSignature(
      timestamp,
      method,
      endpoint,
      bodyString
    );

    return {
      'YAYA-API-KEY': this.apiKey,
      'YAYA-API-TIMESTAMP': timestamp,
      'YAYA-API-SIGN': signature,
      'Content-Type': 'application/json'
    };
  }

  async makeRequest(
    method: string,
    endpoint: string,
    body?: any,
    queryParams?: Record<string, string>
  ): Promise<any> {
    let url = `${this.baseUrl}${endpoint}`;
    
    // Add query parameters if present
    if (queryParams) {
      const params = new URLSearchParams(queryParams);
      url += `?${params.toString()}`;
    }

    const headers = this.getAuthHeaders(method, endpoint, body);
    
    const options: RequestInit = {
      method,
      headers: headers as HeadersInit,
    };

    if (body && method !== 'GET') {
      options.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, options);
      
      if (!response.ok) {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  }
}

export default YaYaAPIAuth;
