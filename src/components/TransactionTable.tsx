import React from 'react';
import { Transaction } from '../services/transactionService';
import './TransactionTable.css';

interface TransactionTableProps {
  transactions: Transaction[];
  currentAccount: string;
}

const TransactionTable: React.FC<TransactionTableProps> = ({ transactions, currentAccount }) => {
  const determineTransactionType = (transaction: Transaction): 'incoming' | 'outgoing' => {
    // If receiver is current user or it's a top-up (sender === receiver), it's incoming
    if (transaction.receiver === currentAccount || 
        transaction.sender === transaction.receiver) {
      return 'incoming';
    }
    return 'outgoing';
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const formatAmount = (amount: number, currency: string): string => {
    return `${amount.toLocaleString()} ${currency}`;
  };

  return (
    <div className="table-container">
      <table className="transaction-table">
        <thead>
          <tr>
            <th>Transaction ID</th>
            <th>Sender</th>
            <th>Receiver</th>
            <th>Amount</th>
            <th>Currency</th>
            <th>Cause</th>
            <th>Created At</th>
            <th>Type</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => {
            const type = determineTransactionType(transaction);
            return (
              <tr key={transaction.id} className={`transaction-row ${type}`}>
                <td className="transaction-id">{transaction.id}</td>
                <td>{transaction.sender}</td>
                <td>{transaction.receiver}</td>
                <td className={`amount ${type}`}>
                  <span className="amount-indicator">
                    {type === 'incoming' ? '+' : '-'}
                  </span>
                  {formatAmount(transaction.amount, transaction.currency)}
                </td>
                <td>{transaction.currency}</td>
                <td>{transaction.cause}</td>
                <td>{formatDate(transaction.created_at)}</td>
                <td>
                  <span className={`transaction-badge ${type}`}>
                    {type === 'incoming' ? '↓ Incoming' : '↑ Outgoing'}
                  </span>
                </td>
              </tr>
            );
          })}
          {transactions.length === 0 && (
            <tr>
              <td colSpan={8} className="no-data">No transactions found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionTable;
