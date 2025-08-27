import React, { useState, useEffect } from 'react';
import TransactionService, { Transaction, TransactionResponse } from '../services/transactionService';
import TransactionTable from './TransactionTable';
import Pagination from './Pagination';
import SearchBar from './SearchBar';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [searchMode, setSearchMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const transactionService = new TransactionService();
  const currentAccount = process.env.REACT_APP_ACCOUNT_NAME || 'test-account';
  const perPage = 10;

  useEffect(() => {
    fetchTransactions(currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  const fetchTransactions = async (page: number) => {
    setLoading(true);
    setError(null);
    
    try {
      const response: TransactionResponse = await transactionService.getTransactions(page, perPage);
      setTransactions(response.data || []);
      setTotalPages(response.total_pages || 1);
      setTotalTransactions(response.total || 0);
      setSearchMode(false);
    } catch (err) {
      setError('Failed to fetch transactions. Please check your API credentials.');
      console.error('Error fetching transactions:', err);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      // If search is cleared, return to normal pagination
      setSearchQuery('');
      setSearchMode(false);
      fetchTransactions(1);
      setCurrentPage(1);
      return;
    }

    setLoading(true);
    setError(null);
    setSearchQuery(query);
    
    try {
      const response: TransactionResponse = await transactionService.searchTransactions(query);
      setTransactions(response.data || []);
      setSearchMode(true);
      setTotalPages(1); // Search results are not paginated in this implementation
      setTotalTransactions(response.data?.length || 0);
    } catch (err) {
      setError('Search failed. Please try again.');
      console.error('Error searching transactions:', err);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleRefresh = () => {
    if (searchMode && searchQuery) {
      handleSearch(searchQuery);
    } else {
      fetchTransactions(currentPage);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>YaYa Wallet Transaction Dashboard</h1>
        <div className="account-info">
          <span className="account-label">Account:</span>
          <span className="account-name">{currentAccount}</span>
        </div>
      </div>

      <div className="dashboard-controls">
        <SearchBar onSearch={handleSearch} />
        <button className="refresh-btn" onClick={handleRefresh}>
          ↻ Refresh
        </button>
      </div>

      {searchMode && searchQuery && (
        <div className="search-info">
          Showing search results for: <strong>"{searchQuery}"</strong>
          <button className="clear-search" onClick={() => handleSearch('')}>
            Clear Search
          </button>
        </div>
      )}

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-label">Total Transactions</div>
          <div className="stat-value">{totalTransactions}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Current Page</div>
          <div className="stat-value">{currentPage} / {totalPages}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Per Page</div>
          <div className="stat-value">{perPage}</div>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <span className="error-icon">⚠</span>
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <div className="loading-text">Loading transactions...</div>
        </div>
      ) : (
        <>
          <TransactionTable 
            transactions={transactions} 
            currentAccount={currentAccount}
          />
          
          {!searchMode && totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
