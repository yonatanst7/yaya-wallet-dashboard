import YaYaAPIAuth from '../utils/apiAuth';
import { MockDataService } from './mockData';

/**
 * Represents a single transaction in the YaYa wallet system
 */
export interface Transaction {
  id: string;
  sender: string;
  receiver: string;
  amount: number;
  currency: string;
  cause: string;
  created_at: string;
}

/**
 * API response structure for paginated transaction data
 */
export interface TransactionResponse {
  data: Transaction[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

/**
 * Transaction type enumeration for better type safety
 */
export type TransactionType = 'incoming' | 'outgoing';

/**
 * Service class for handling transaction operations
 * Provides methods for fetching, searching, and categorizing transactions
 */
class TransactionService {
  private readonly apiAuth: YaYaAPIAuth;
  private readonly currentAccount: string;
  private readonly DEFAULT_ACCOUNT = 'test-account';

  constructor() {
    this.apiAuth = new YaYaAPIAuth();
    this.currentAccount = process.env.REACT_APP_ACCOUNT_NAME || this.DEFAULT_ACCOUNT;
  }

  /**
   * Fetches paginated transactions from the API
   * Falls back to mock data if API request fails
   * @param page - Page number to fetch (1-indexed)
   * @param perPage - Number of items per page
   * @returns Promise with transaction response data
   */
  async getTransactions(page: number = 1, perPage: number = 10): Promise<TransactionResponse> {
    try {
      // Attempt to fetch real data from YaYa API
      const response = await this.apiAuth.makeRequest(
        'GET',
        '/api/en/transaction/find-by-user',
        null,
        { 
          p: page.toString(),
          per_page: perPage.toString() 
        }
      );
      
      console.log('Successfully fetched real transaction data');
      return response;
    } catch (error) {
      // Log error and fallback to mock data
      console.error('Error fetching transactions from API:', error);
      console.log('Using mock data as fallback');
      return await MockDataService.getTransactions(page, perPage);
    }
  }

  /**
   * Searches transactions based on a query string
   * Searches across sender, receiver, cause, and transaction ID
   * @param query - Search query string
   * @returns Promise with filtered transaction response
   */
  async searchTransactions(query: string): Promise<TransactionResponse> {
    // Return empty result for empty queries
    if (!query.trim()) {
      return {
        data: [],
        total: 0,
        page: 1,
        per_page: 10,
        total_pages: 0
      };
    }

    try {
      // Attempt to search using YaYa API
      const response = await this.apiAuth.makeRequest(
        'POST',
        '/api/en/transaction/search',
        { query }
      );
      
      console.log(`Search successful for query: "${query}"`);
      return response;
    } catch (error) {
      // Log error and fallback to mock search
      console.error('Error searching transactions via API:', error);
      console.log('Using mock search as fallback');
      return await MockDataService.searchTransactions(query);
    }
  }

  /**
   * Determines if a transaction is incoming or outgoing
   * @param transaction - Transaction to categorize
   * @returns 'incoming' for received funds, 'outgoing' for sent funds
   */
  determineTransactionType(transaction: Transaction): TransactionType {
    // Check if transaction is incoming:
    // 1. Receiver is current user
    // 2. Self-transfer (top-up) where sender equals receiver
    const isIncoming = transaction.receiver === this.currentAccount || 
                      transaction.sender === transaction.receiver;
    
    return isIncoming ? 'incoming' : 'outgoing';
  }

  /**
   * Gets the current account name
   * @returns Current account identifier
   */
  getCurrentAccount(): string {
    return this.currentAccount;
  }
}

export default TransactionService;
