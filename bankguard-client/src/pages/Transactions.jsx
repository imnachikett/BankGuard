import { useEffect, useState } from "react";
import {
    ArrowDownLeft,
    ArrowUpRight,
    ArrowLeftRight,
    Receipt,
    Search,
    RefreshCw
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function Transactions() {

    const { user } = useAuth();

    const isAdmin = user.role === "Admin";

    const [transactions, setTransactions] = useState([]);
    const [accounts, setAccounts] = useState([]);

    const [accountId, setAccountId] = useState("");
    const [filter, setFilter] = useState("All");
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedTransaction, setSelectedTransaction] =
        useState(null);

    // Fetch transaction history
    const fetchTransactions = async () => {

        setLoading(true);
        setError("");

        try {

            if (isAdmin) {

                const response =
                    await api.get("/transaction");

                setTransactions(response.data);

            } else {

                const response =
                    await api.get("/account/myaccounts");

                const myAccounts = response.data;

                setAccounts(myAccounts);

                const results = await Promise.all(
                    myAccounts.map(account =>
                        api.get(
                            `/transaction/account/${account.id}`
                        )
                    )
                );

                const allTransactions = results.flatMap(
                    response => response.data
                );

                setTransactions(allTransactions);
            }

        } catch (err) {

            setError(
                err.response?.status === 401
                    ? "Session expired. Please login again."
                    : "Unable to load transaction history."
            );

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, [isAdmin]);

    // Fetch individual transaction details
    const viewTransaction = async (id) => {

        setError("");

        try {

            const response = await api.get(
                `/transaction/${id}`
            );

            setSelectedTransaction(response.data);

        } catch {

            setError("Unable to load transaction details.");
        }
    };

    const formatMoney = (value) =>
        Number(value).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR"
        });

    const isCredit = (type) =>
        type === "Deposit" ||
        type === "Transfer Credit";

    // Filter and sort transactions
    const filteredTransactions = transactions
        .filter(transaction => {

            const matchesType =
                filter === "All" ||
                transaction.transactionType === filter;

            const matchesAccount =
                accountId === "" ||
                transaction.accountId === Number(accountId);

            const query = search.trim().toLowerCase();

            const matchesSearch =
                String(transaction.id).includes(query) ||
                String(transaction.accountId).includes(query) ||
                (transaction.referenceNumber || "")
                    .toLowerCase().includes(query) ||
                transaction.transactionType
                    .toLowerCase().includes(query);

            return matchesType &&
                   matchesAccount &&
                   matchesSearch;

        })
        .sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );

    const totalCredit = filteredTransactions
        .filter(t => isCredit(t.transactionType))
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalDebit = filteredTransactions
        .filter(t => !isCredit(t.transactionType))
        .reduce((sum, t) => sum + Number(t.amount), 0);

    return (

        <div className="dashboard-layout">

            <Sidebar />

            <main className="main-content">

                <Navbar />

                <div className="dashboard-content">

                    <div className="dashboard-heading">

                        <div>

                            <h1>Transaction History</h1>

                            <p className="page-subtitle">
                                {isAdmin
                                    ? "Monitor all banking transactions"
                                    : "View your deposits, withdrawals and transfers"}
                            </p>

                        </div>

                        <button
                            className="refresh-button"
                            onClick={fetchTransactions}
                            disabled={loading}
                        >
                            <RefreshCw size={18} />
                            Refresh
                        </button>

                    </div>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    {/* Transaction Statistics */}

                    <div className="stats-grid">

                        <div className="stat-card">

                            <Receipt size={25} />

                            <p>Transactions</p>

                            <h2>
                                {filteredTransactions.length}
                            </h2>

                        </div>

                        <div className="stat-card">

                            <ArrowDownLeft size={25} />

                            <p>Total Credit</p>

                            <h2 className="credit-text">
                                {formatMoney(totalCredit)}
                            </h2>

                        </div>

                        <div className="stat-card">

                            <ArrowUpRight size={25} />

                            <p>Total Debit</p>

                            <h2 className="debit-text">
                                {formatMoney(totalDebit)}
                            </h2>

                        </div>

                    </div>

                    <div className="table-panel">

                        <div className="table-heading">

                            <h2>Transaction Records</h2>

                            <div className="search-box">

                                <Search size={18} />

                                <input
                                    type="text"
                                    placeholder="Search transactions..."
                                    value={search}
                                    onChange={e =>
                                        setSearch(e.target.value)}
                                />

                            </div>

                        </div>

                        {/* Filters */}

                        <div className="transaction-filters">

                            <select
                                className="form-select"
                                value={filter}
                                onChange={e =>
                                    setFilter(e.target.value)}
                            >

                                <option value="All">
                                    All Transactions
                                </option>

                                <option value="Deposit">
                                    Deposits
                                </option>

                                <option value="Withdrawal">
                                    Withdrawals
                                </option>

                                <option value="Transfer Debit">
                                    Transfer Debit
                                </option>

                                <option value="Transfer Credit">
                                    Transfer Credit
                                </option>

                            </select>

                            {!isAdmin && (

                                <select
                                    className="form-select"
                                    value={accountId}
                                    onChange={e =>
                                        setAccountId(e.target.value)}
                                >

                                    <option value="">
                                        All Accounts
                                    </option>

                                    {accounts.map(account => (

                                        <option
                                            key={account.id}
                                            value={account.id}
                                        >
                                            {account.accountType}
                                            {" - ID: "}
                                            {account.id}
                                        </option>

                                    ))}

                                </select>

                            )}

                        </div>

                        {loading ? (

                            <p>Loading transactions...</p>

                        ) : (

                            <div className="table-wrapper">

                                <table className="data-table">

                                    <thead>

                                        <tr>
                                            <th>ID</th>
                                            <th>Account ID</th>
                                            <th>Type</th>
                                            <th>Amount</th>
                                            <th>Balance Before</th>
                                            <th>Balance After</th>
                                            <th>Date</th>
                                            <th>Action</th>
                                        </tr>

                                    </thead>

                                    <tbody>

                                        {filteredTransactions.map(t => (

                                            <tr key={t.id}>

                                                <td>#{t.id}</td>

                                                <td>{t.accountId}</td>

                                                <td>

                                                    <div className="transaction-type">

                                                        {t.transactionType === "Deposit"
                                                            ? <ArrowDownLeft size={18} />
                                                            : t.transactionType === "Withdrawal"
                                                            ? <ArrowUpRight size={18} />
                                                            : <ArrowLeftRight size={18} />}

                                                        {t.transactionType}

                                                    </div>

                                                </td>

                                                <td className={
                                                    isCredit(t.transactionType)
                                                        ? "credit-text"
                                                        : "debit-text"
                                                }>

                                                    {isCredit(t.transactionType)
                                                        ? "+" : "-"}

                                                    {formatMoney(t.amount)}

                                                </td>

                                                <td>
                                                    {formatMoney(t.balanceBefore)}
                                                </td>

                                                <td>
                                                    {formatMoney(t.balanceAfter)}
                                                </td>

                                                <td>
                                                    {new Date(
                                                        t.createdAt
                                                    ).toLocaleString("en-IN")}
                                                </td>

                                                <td>

                                                    <button
                                                        className="review-btn"
                                                        onClick={() =>
                                                            viewTransaction(t.id)}
                                                    >
                                                        View
                                                    </button>

                                                </td>

                                            </tr>

                                        ))}

                                        {filteredTransactions.length === 0 && (

                                            <tr>
                                                <td colSpan="8">
                                                    No transactions found.
                                                </td>
                                            </tr>

                                        )}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </div>

                </div>

            </main>

            {/* Transaction Details Modal */}

            {selectedTransaction && (

                <div className="modal-overlay">

                    <div
                        className="modal-card"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Transaction details"
                    >

                        <h2>Transaction Details</h2>

                        <p className="page-subtitle">
                            Transaction #{selectedTransaction.id}
                        </p>

                        <div className="transaction-detail-amount">

                            <Receipt
                                size={38}
                                color="#38bdf8"
                            />

                            <h1 className={
                                isCredit(selectedTransaction.transactionType)
                                    ? "credit-text"
                                    : "debit-text"
                            }>

                                {formatMoney(
                                    selectedTransaction.amount
                                )}

                            </h1>

                            <span>
                                {selectedTransaction.transactionType}
                            </span>

                        </div>

                        <div className="transaction-details">

                            <p>
                                <span>Account ID</span>
                                <strong>
                                    {selectedTransaction.accountId}
                                </strong>
                            </p>

                            <p>
                                <span>Balance Before</span>
                                <strong>
                                    {formatMoney(
                                        selectedTransaction.balanceBefore
                                    )}
                                </strong>
                            </p>

                            <p>
                                <span>Balance After</span>
                                <strong>
                                    {formatMoney(
                                        selectedTransaction.balanceAfter
                                    )}
                                </strong>
                            </p>

                            <p>
                                <span>Status</span>
                                <strong className="credit-text">
                                    Successful
                                </strong>
                            </p>

                            <p>
                                <span>Date</span>
                                <strong>
                                    {new Date(
                                        selectedTransaction.createdAt
                                    ).toLocaleString("en-IN")}
                                </strong>
                            </p>

                        </div>

                        <div className="account-info-box">

                            <p>Reference Number</p>

                            <strong className="reference-number">
                                {selectedTransaction.referenceNumber}
                            </strong>

                        </div>

                        <button
                            className="login-button"
                            onClick={() =>
                                setSelectedTransaction(null)}
                        >
                            Close
                        </button>

                    </div>

                </div>

            )}

        </div>
    );
}