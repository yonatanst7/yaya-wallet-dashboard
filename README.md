# YaYa Wallet Transaction Dashboard

A secure, responsive React-based dashboard for monitoring YaYa Wallet transactions with advanced search, pagination, and visual transaction indicators.

## Features

- **Transaction List**: View all your transactions in a clean, organized table
- **Transaction Types**: Visual indicators for incoming (green) and outgoing (red) transactions
- **Pagination**: Navigate through large sets of transactions with ease
- **Search**: Find specific transactions by sender, receiver, cause, or transaction ID
- **Real-time Updates**: Refresh button to fetch the latest transactions
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Secure API Integration**: HMAC-SHA256 authentication for secure API calls
- **Error Handling**: Graceful error messages and fallback to mock data
- **Mock Data**: 127 realistic transactions for testing and development
- **Type Safety**: Enhanced TypeScript typing for better development experience

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- YaYa Wallet API credentials (API Key and API Secret)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd yaya-wallet-dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
   - Copy the `.env.example` to `.env` (or create `.env` if not exists)
   - Add your YaYa Wallet API credentials:
```env
REACT_APP_YAYA_API_KEY=your-api-key-here
REACT_APP_YAYA_API_SECRET=your-api-secret-here
REACT_APP_YAYA_BASE_URL=https://sandbox.yayawallet.com
REACT_APP_ACCOUNT_NAME=your-account-name
```

## Running the Application

Start the development server:
```bash
npm start
```

The application will open at [http://localhost:3000](http://localhost:3000)

## Building for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## Project Structure

```
src/
├── components/
│   ├── Dashboard.tsx         # Main dashboard component
│   ├── Dashboard.css         # Dashboard styles
│   ├── TransactionTable.tsx  # Transaction table component
│   ├── TransactionTable.css  # Table styles with visual indicators
│   ├── Pagination.tsx        # Pagination controls
│   ├── Pagination.css        # Pagination styles
│   ├── SearchBar.tsx         # Search functionality
│   └── SearchBar.css         # Search bar styles
├── services/
│   └── transactionService.ts # API interaction service
├── utils/
│   └── apiAuth.ts            # HMAC-SHA256 authentication implementation
├── App.tsx                   # Main app component
└── App.css                   # Global styles
```

## Security Implementation

### API Authentication
The application implements the YaYa Wallet custom HMAC-SHA256 authentication scheme:

1. **Secure Credential Storage**: API credentials are stored in environment variables, never in source code
2. **HMAC-SHA256 Signing**: Each request is signed using:
   - Timestamp + Method + Endpoint + Body
   - Signed with API Secret using SHA256
   - Encoded in Base64
3. **Required Headers**:
   - `YAYA-API-KEY`: Your API key
   - `YAYA-API-TIMESTAMP`: Current timestamp in milliseconds
   - `YAYA-API-SIGN`: Base64-encoded signature

### Security Best Practices
- Environment variables for sensitive data
- No hardcoded credentials
- HTTPS-only communication
- Input validation on search queries
- Error handling without exposing sensitive information

## Key Features Explained

### Transaction Types
- **Incoming Transactions**: 
  - Transactions where the receiver is the current account
  - Top-up transactions (sender === receiver)
  - Displayed with green indicators (+)
- **Outgoing Transactions**:
  - Transactions where the sender is the current account
  - Displayed with red indicators (-)

### Pagination
- Query parameter `p` controls the current page
- Configurable items per page (default: 10)
- Smart pagination controls with ellipsis for large datasets

### Search
- Real-time search across:
  - Sender account name
  - Receiver account name
  - Transaction cause
  - Transaction ID
- Clear search button to return to paginated view

### Responsive Design
- Desktop: Full table view with all columns
- Tablet: Optimized spacing and font sizes
- Mobile: Horizontal scroll for table, stacked controls

## Testing Approach

### Manual Testing
1. **Authentication Testing**:
   - Verify API credentials are correctly loaded from environment
   - Test signature generation with different request types
   - Confirm 401 errors with invalid credentials

2. **Functionality Testing**:
   - Test pagination navigation (first, last, middle pages)
   - Verify search functionality with various queries
   - Confirm transaction type detection (incoming/outgoing)
   - Test refresh functionality

3. **Responsive Testing**:
   - Test on different screen sizes (mobile, tablet, desktop)
   - Verify table scrolling on mobile devices
   - Check control layout adaptation

4. **Error Handling**:
   - Test with network disconnection
   - Verify error messages display correctly
   - Test recovery from errors

### Testing Checklist
- [ ] API authentication working
- [ ] Transactions loading correctly
- [ ] Pagination controls functioning
- [ ] Search returning relevant results
- [ ] Visual indicators displaying correctly
- [ ] Responsive design working on all screen sizes
- [ ] Error states handled gracefully
- [ ] Environment variables loading correctly

## Assumptions Made

1. **API Response Format**: Assumed the API returns transactions with the specified fields (id, sender, receiver, amount, currency, cause, created_at)
2. **Account Identification**: Used environment variable for current account name to determine transaction direction
3. **Top-up Transactions**: Assumed top-up transactions have the same sender and receiver
4. **Search API**: Assumed the search endpoint accepts a JSON body with a "query" parameter
5. **Pagination**: Assumed the API supports "p" and "per_page" query parameters

## Problem-Solving Approach

1. **Security First**: Started with implementing secure API authentication to protect credentials
2. **Component Architecture**: Built modular, reusable components for maintainability
3. **User Experience**: Added visual indicators and responsive design for better usability
4. **Error Handling**: Implemented comprehensive error handling with user-friendly messages
5. **Performance**: Used pagination to handle large datasets efficiently
6. **Code Quality**: Used TypeScript for type safety and better development experience

## CORS Solution

The YaYa Wallet API doesn't allow direct browser requests due to CORS policy. This application implements multiple solutions:

### 1. Proxy Configuration
- Added `"proxy": "https://sandbox.yayawallet.com"` to `package.json`
- This routes API calls through the development server to avoid CORS

### 2. Mock Data Fallback
- If API calls fail due to CORS, the app automatically falls back to mock data
- This ensures the dashboard remains functional for development and testing
- Mock data includes realistic transaction examples with proper formatting

### 3. Production Deployment
For production deployment, you'll need:
- A backend server to proxy API requests
- Or deploy to a domain whitelisted by YaYa Wallet
- Or use a CORS proxy service (not recommended for production)

## Troubleshooting

### Common Issues

1. **"Failed to fetch transactions" / CORS Error**
   - This is expected in development due to CORS policy
   - The app automatically falls back to mock data
   - Check browser console - you should see "Falling back to mock data" message
   - For production, implement a backend proxy server

2. **Empty transaction list**
   - If using real API: Verify your account has transactions
   - If using mock data: Check that mock data service is working
   - Check the account name in environment variables

3. **Search not working**
   - Ensure the search query is not empty
   - With mock data, search works across all transaction fields
   - Check browser console for any JavaScript errors

## Future Enhancements

- Add transaction filtering by date range
- Implement transaction export (CSV/PDF)
- Add real-time updates using WebSockets
- Include transaction details modal
- Add unit and integration tests
- Implement caching for better performance

## License

This project is developed as a technical assessment for YaYa Wallet.
