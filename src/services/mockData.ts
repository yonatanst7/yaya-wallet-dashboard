import { Transaction, TransactionResponse } from './transactionService';

/**
 * Mock data service for development and testing
 * Generates realistic transaction data when API is unavailable
 */

// Constants for mock data generation
const MOCK_DATA_CONFIG = {
  TOTAL_TRANSACTIONS: 127,
  TRANSACTION_TYPES: {
    INCOMING: 0.4,  // 40% of transactions
    OUTGOING: 0.85, // 45% of transactions (0.85 - 0.4)
    TOPUP: 1.0      // 15% of transactions (1.0 - 0.85)
  },
  AMOUNT_RANGES: {
    INCOMING: { MIN: 100, MAX: 15000 },
    OUTGOING: { MIN: 50, MAX: 5000 },
    TOPUP: { MIN: 1000, MAX: 10000 }
  },
  NETWORK_DELAY: {
    FETCH: 500,  // ms
    SEARCH: 300  // ms
  }
};

/**
 * Generates a set of realistic mock transactions
 * @returns Array of mock transactions sorted by date (newest first)
 */
function generateMockTransactions(): Transaction[] {
  const transactions: Transaction[] = [];
  
  // Define realistic merchant categories
  const merchants = [
    'grocery-mart', 'restaurant-abc', 'taxi-service', 'coffee-shop', 'pharmacy-plus',
    'bookstore-xyz', 'gym-fitness', 'cinema-palace', 'gas-station', 'supermarket-24',
    'electronics-store', 'clothing-boutique', 'hardware-shop', 'bakery-fresh', 'pizza-place',
    'hair-salon', 'laundry-service', 'pet-store', 'flower-shop', 'music-store'
  ];
  
  const senders = [
    'john-doe-wallet', 'jane-smith-wallet', 'salary-dept', 'bonus-dept', 'friend-wallet',
    'family-member', 'business-partner', 'insurance-co', 'government-subsidy', 'scholarship-fund',
    'freelance-client', 'rental-income', 'investment-returns', 'dividend-payment', 'tax-refund'
  ];
  
  const utilities = [
    'electricity-company', 'water-utility', 'internet-provider', 'mobile-carrier', 'gas-company',
    'waste-management', 'cable-tv', 'streaming-service', 'insurance-premium', 'loan-payment'
  ];
  
  const causes = {
    incoming: [
      'Payment for services', 'Monthly salary', 'Performance bonus', 'Freelance payment',
      'Loan repayment', 'Gift from family', 'Investment returns', 'Dividend payment',
      'Insurance claim', 'Tax refund', 'Scholarship disbursement', 'Commission earned',
      'Rental income', 'Product refund', 'Cashback reward'
    ],
    outgoing: [
      'Grocery shopping', 'Restaurant bill', 'Transportation fare', 'Coffee purchase',
      'Medicine purchase', 'Book purchase', 'Gym membership', 'Movie tickets', 'Fuel purchase',
      'Clothing purchase', 'Hardware supplies', 'Bakery items', 'Pizza delivery', 'Haircut service',
      'Laundry service', 'Pet supplies', 'Flowers purchase', 'Music subscription', 'Utility payment'
    ],
    topup: [
      'Top-up from bank', 'ATM deposit', 'Bank transfer', 'Mobile deposit', 'Cash deposit'
    ]
  };

  // Calculate start date for transaction history
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - MOCK_DATA_CONFIG.TOTAL_TRANSACTIONS);

  // Generate transactions with realistic patterns
  for (let i = 1; i <= MOCK_DATA_CONFIG.TOTAL_TRANSACTIONS; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    date.setHours(Math.floor(Math.random() * 24));
    date.setMinutes(Math.floor(Math.random() * 60));
    
    // Determine transaction type based on configured distribution
    const txnType = Math.random();
    let transaction: Transaction;
    
    if (txnType < MOCK_DATA_CONFIG.TRANSACTION_TYPES.INCOMING) {
      // Generate incoming transaction
      transaction = createIncomingTransaction(i, date, senders, causes.incoming);
    } else if (txnType < MOCK_DATA_CONFIG.TRANSACTION_TYPES.OUTGOING) {
      // Generate outgoing transaction
      transaction = createOutgoingTransaction(i, date, merchants, utilities, causes.outgoing);
    } else {
      // Generate top-up transaction
      transaction = createTopupTransaction(i, date, causes.topup);
    }
    
    transactions.push(transaction);
  }
  
  // Sort transactions by date (newest first)
  transactions.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  
  return transactions;
}

/**
 * Creates an incoming transaction
 */
function createIncomingTransaction(
  id: number,
  date: Date,
  senders: string[],
  causes: string[]
): Transaction {
  const { MIN, MAX } = MOCK_DATA_CONFIG.AMOUNT_RANGES.INCOMING;
  return {
    id: `TXN${String(id).padStart(3, '0')}`,
    sender: senders[Math.floor(Math.random() * senders.length)],
    receiver: 'test-account',
    amount: Math.round((Math.random() * (MAX - MIN) + MIN) * 100) / 100,
    currency: 'ETB',
    cause: causes[Math.floor(Math.random() * causes.length)],
    created_at: date.toISOString()
  };
}

/**
 * Creates an outgoing transaction
 */
function createOutgoingTransaction(
  id: number,
  date: Date,
  merchants: string[],
  utilities: string[],
  causes: string[]
): Transaction {
  const { MIN, MAX } = MOCK_DATA_CONFIG.AMOUNT_RANGES.OUTGOING;
  const receiverType = Math.random();
  const receiver = receiverType < 0.7 
    ? merchants[Math.floor(Math.random() * merchants.length)]
    : utilities[Math.floor(Math.random() * utilities.length)];
  
  return {
    id: `TXN${String(id).padStart(3, '0')}`,
    sender: 'test-account',
    receiver: receiver,
    amount: Math.round((Math.random() * (MAX - MIN) + MIN) * 100) / 100,
    currency: 'ETB',
    cause: causes[Math.floor(Math.random() * causes.length)],
    created_at: date.toISOString()
  };
}

/**
 * Creates a top-up transaction
 */
function createTopupTransaction(
  id: number,
  date: Date,
  causes: string[]
): Transaction {
  const { MIN, MAX } = MOCK_DATA_CONFIG.AMOUNT_RANGES.TOPUP;
  return {
    id: `TXN${String(id).padStart(3, '0')}`,
    sender: 'test-account',
    receiver: 'test-account',
    amount: Math.round((Math.random() * (MAX - MIN) + MIN) * 100) / 100,
    currency: 'ETB',
    cause: causes[Math.floor(Math.random() * causes.length)],
    created_at: date.toISOString()
  };
}

// Generate mock transactions on module load
const mockTransactions: Transaction[] = generateMockTransactions();

/**
 * Mock data service for simulating API responses
 */
export class MockDataService {
  /**
   * Simulates fetching paginated transactions
   * @param page - Page number (1-indexed)
   * @param perPage - Items per page
   * @returns Promise with paginated transaction data
   */
  static getTransactions(page: number = 1, perPage: number = 10): Promise<TransactionResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const startIndex = (page - 1) * perPage;
        const endIndex = startIndex + perPage;
        const paginatedData = mockTransactions.slice(startIndex, endIndex);
        
        resolve({
          data: paginatedData,
          total: mockTransactions.length,
          page: page,
          per_page: perPage,
          total_pages: Math.ceil(mockTransactions.length / perPage)
        });
      }, MOCK_DATA_CONFIG.NETWORK_DELAY.FETCH);
    });
  }

  /**
   * Simulates searching transactions
   * @param query - Search query string
   * @returns Promise with filtered transaction data
   */
  static searchTransactions(query: string): Promise<TransactionResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const searchTerm = query.toLowerCase();
        const filteredTransactions = mockTransactions.filter(transaction =>
          transaction.sender.toLowerCase().includes(searchTerm) ||
          transaction.receiver.toLowerCase().includes(searchTerm) ||
          transaction.cause.toLowerCase().includes(searchTerm) ||
          transaction.id.toLowerCase().includes(searchTerm)
        );
        
        resolve({
          data: filteredTransactions,
          total: filteredTransactions.length,
          page: 1,
          per_page: filteredTransactions.length,
          total_pages: 1
        });
      }, MOCK_DATA_CONFIG.NETWORK_DELAY.SEARCH);
    });
  }
}
