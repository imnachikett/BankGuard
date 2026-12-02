import { useEffect, useState } from "react";
import {
    Search,
    RefreshCw,
    Lock,
    Unlock,
    PlusCircle
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../api/axios";

export default function AdminAccounts() {

    const [accounts, setAccounts] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedAccount, setSelectedAccount] = useState(null);
    const [amount, setAmount] = useState("");
    const [processing, setProcessing] = useState(false);

    const fetchAccounts = async () => {

        setLoading(true);

        try {
            const response = await api.get("/account");

            setAccounts(response.data);

        } catch {
            setError("Unable to fetch accounts.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, []);

    const getError = (err) => {

        const data = err.response?.data;

        return typeof data === "string"
            ? data
            : data?.message || "Operation failed";
    };

    // Freeze or unfreeze account
    const toggleAccount = async (account) => {

        const action = account.isActive
            ? "freeze" : "unfreeze";

        if (!window.confirm(
            `Are you sure you want to ${action} this account?`
        )) {
            return;
        }

        setError("");
        setSuccess("");
        setProcessing(true);

        try {

            const response = await api.put(
                `/admin/account/${account.id}/${action}`
            );

            setSuccess(response.data.message);

            await fetchAccounts();

        } catch (err) {

            setError(getError(err));

        } finally {

            setProcessing(false);
        }
    };

    // Deposit money
    const handleDeposit = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        if (!selectedAccount ||
            !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0) {

            setError("Enter a valid deposit amount.");
            return;
        }

        setProcessing(true);

        try {

            const response = await api.post(
                `/account/${selectedAccount.id}/deposit`,
                {
                    amount: Number(amount)
                }
            );

            setSuccess(response.data.message);

            setSelectedAccount(null);
            setAmount("");

            await fetchAccounts();

        } catch (err) {

            setError(getError(err));

        } finally {

            setProcessing(false);
        }
    };

    // Search accounts
    const filteredAccounts = accounts.filter(account => {

        const query = search.trim().toLowerCase();

        return (
            String(account.id).includes(query) ||
            String(account.customerId).includes(query) ||
            account.accountNumber.toLowerCase().includes(query) ||
            account.accountType.toLowerCase().includes(query)
        );
    });

    const formatMoney = (amount) =>
        Number(amount).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR"
        });

    return (
        <div className="dashboard-layout">

            <Sidebar />

            <main className="main-content">

                <Navbar />

                <div className="dashboard-content">

                    <div className="dashboard-heading">

                        <div>
                            <h1>Manage Accounts</h1>

                            <p className="page-subtitle">
                                Monitor and manage bank accounts
                            </p>
                        </div>

                        <button
                            className="refresh-button"
                            disabled={loading || processing}
                            onClick={() => {
                                setError("");
                                fetchAccounts();
                            }}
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

                    {success && (
                        <div className="success-message">
                            {success}
                        </div>
                    )}

                    <div className="stats-grid">

                        <div className="stat-card">
                            <p>Total Accounts</p>
                            <h2>{accounts.length}</h2>
                        </div>

                        <div className="stat-card">
                            <p>Active Accounts</p>
                            <h2>
                                {accounts.filter(
                                    a => a.isActive
                                ).length}
                            </h2>
                        </div>

                        <div className="stat-card">
                            <p>Frozen Accounts</p>
                            <h2>
                                {accounts.filter(
                                    a => !a.isActive
                                ).length}
                            </h2>
                        </div>

                    </div>

                    <div className="table-panel">

                        <div className="table-heading">

                            <h2>Bank Accounts</h2>

                            <div className="search-box">

                                <Search size={18} />

                                <input
                                    type="text"
                                    placeholder="Search accounts..."
                                    value={search}
                                    onChange={e =>
                                        setSearch(e.target.value)}
                                />

                            </div>

                        </div>

                        {loading ? (

                            <p>Loading accounts...</p>

                        ) : (

                            <div className="table-wrapper">

                                <table className="data-table">

                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Customer ID</th>
                                            <th>Account Number</th>
                                            <th>Type</th>
                                            <th>Balance</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {filteredAccounts.map(account => (

                                            <tr key={account.id}>

                                                <td>{account.id}</td>

                                                <td>
                                                    {account.customerId}
                                                </td>

                                                <td>
                                                    {account.accountNumber}
                                                </td>

                                                <td>
                                                    {account.accountType}
                                                </td>

                                                <td>
                                                    {formatMoney(
                                                        account.balance)}
                                                </td>

                                                <td>

                                                    <span className={
                                                        account.isActive
                                                        ? "status-active"
                                                        : "status-frozen"
                                                    }>
                                                        {account.isActive
                                                            ? "Active"
                                                            : "Frozen"}
                                                    </span>

                                                </td>

                                                <td>

                                                    <div className="table-actions">

                                                        <button
                                                            className="deposit-btn"
                                                            disabled={
                                                                !account.isActive ||
                                                                processing
                                                            }
                                                            onClick={() => {
                                                                setAmount("");
                                                                setError("");
                                                                setSelectedAccount(
                                                                    account);
                                                            }}
                                                        >
                                                            <PlusCircle size={15} />
                                                            Deposit
                                                        </button>

                                                        <button
                                                            disabled={processing}
                                                            className={
                                                                account.isActive
                                                                ? "freeze-btn"
                                                                : "unfreeze-btn"
                                                            }
                                                            onClick={() =>
                                                                toggleAccount(account)}
                                                        >

                                                            {account.isActive
                                                                ? <Lock size={15} />
                                                                : <Unlock size={15} />}

                                                            {account.isActive
                                                                ? "Freeze"
                                                                : "Unfreeze"}

                                                        </button>

                                                    </div>

                                                </td>

                                            </tr>

                                        ))}

                                        {filteredAccounts.length === 0 && (

                                            <tr>
                                                <td colSpan="7">
                                                    No accounts found.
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

            {/* Deposit Modal */}

            {selectedAccount && (

                <div className="modal-overlay">

                    <div className="modal-card"
                         role="dialog"
                         aria-modal="true"
                         aria-label="Deposit money">

                        <h2>Deposit Money</h2>

                        <p className="page-subtitle">
                            Account ID: {selectedAccount.id}
                        </p>

                        <p>
                            Current Balance: {
                                formatMoney(selectedAccount.balance)
                            }
                        </p>

                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleDeposit}>

                            <label>Deposit Amount (₹)</label>

                            <div className="input-group">

                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    placeholder="Enter amount"
                                    value={amount}
                                    onChange={e =>
                                        setAmount(e.target.value)}
                                    required
                                />

                            </div>

                            <button
                                className="login-button"
                                disabled={processing}
                            >
                                {processing
                                    ? "Processing..."
                                    : "Confirm Deposit"}
                            </button>

                            <button
                                type="button"
                                className="cancel-btn"
                                disabled={processing}
                                onClick={() => {
                                    setSelectedAccount(null);
                                    setAmount("");
                                    setError("");
                                }}
                            >
                                Cancel
                            </button>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}