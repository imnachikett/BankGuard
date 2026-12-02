import { useEffect, useState } from "react";
import {
    Wallet,
    CreditCard,
    PlusCircle,
    ArrowUpRight,
    RefreshCw
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function Accounts() {

    const { user } = useAuth();

    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [accountType, setAccountType] = useState("Savings");

    const [selectedAccount, setSelectedAccount] = useState(null);
    const [amount, setAmount] = useState("");

    // Fetch customer accounts
    const fetchAccounts = async () => {

        setLoading(true);

        try {

            const response =
                await api.get("/account/myaccounts");

            setAccounts(response.data);

        } catch (err) {

            setError(
                err.response?.status === 401
                    ? "Session expired. Please login again."
                    : "Unable to load accounts."
            );

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, []);

    // Handle API errors
    const getError = (err) => {

        const data = err.response?.data;

        if (typeof data === "string") {
            return data;
        }

        if (data?.data?.reason) {
            return `${data.message}: ${data.data.reason}`;
        }

        return data?.message || "Operation failed.";
    };

    // Create new bank account
    const createAccount = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");
        setProcessing(true);

        try {

            await api.post("/account", {
                customerId: user.customerId,
                accountType: accountType
            });

            setSuccess("Bank account created successfully.");

            setShowCreateModal(false);

            await fetchAccounts();

        } catch (err) {

            setError(getError(err));

        } finally {

            setProcessing(false);
        }
    };

    // Withdraw money
    const handleWithdraw = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        const withdrawalAmount = Number(amount);

        if (!Number.isFinite(withdrawalAmount) ||
            withdrawalAmount <= 0) {

            setError("Enter a valid withdrawal amount.");
            return;
        }

        setProcessing(true);

        try {

            const response = await api.post(
                `/account/${selectedAccount.id}/withdraw`,
                {
                    amount: withdrawalAmount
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

    const formatMoney = (value) =>
        Number(value).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR"
        });

    const totalBalance = accounts.reduce(
        (total, account) => total + account.balance,
        0
    );

    return (
        <div className="dashboard-layout">

            <Sidebar />

            <main className="main-content">

                <Navbar />

                <div className="dashboard-content">

                    <div className="dashboard-heading">

                        <div>
                            <h1>My Bank Accounts</h1>

                            <p className="page-subtitle">
                                View and manage your bank accounts
                            </p>
                        </div>

                        <button
                            className="primary-btn"
                            disabled={processing}
                            onClick={() => {
                                setError("");
                                setAccountType("Savings");
                                setShowCreateModal(true);
                            }}
                        >
                            <PlusCircle size={18} />
                            Open New Account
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

                    {/* Statistics */}

                    <div className="stats-grid">

                        <div className="stat-card">
                            <Wallet size={25} />
                            <p>Total Balance</p>
                            <h2>{formatMoney(totalBalance)}</h2>
                        </div>

                        <div className="stat-card">
                            <CreditCard size={25} />
                            <p>Total Accounts</p>
                            <h2>{accounts.length}</h2>
                        </div>

                        <div className="stat-card">
                            <CreditCard size={25} />
                            <p>Active Accounts</p>
                            <h2>
                                {accounts.filter(
                                    a => a.isActive
                                ).length}
                            </h2>
                        </div>

                    </div>

                    <div className="account-section-heading">

                        <h2>Your Accounts</h2>

                        <button
                            className="refresh-button"
                            disabled={loading || processing}
                            onClick={() => {
                                setError("");
                                fetchAccounts();
                            }}
                        >
                            <RefreshCw size={17} />
                            Refresh
                        </button>

                    </div>

                    {loading ? (

                        <p>Loading accounts...</p>

                    ) : (

                        <div className="accounts-grid">

                            {accounts.map(account => (

                                <div
                                    className="customer-account-panel"
                                    key={account.id}
                                >

                                    <div className="bank-card">

                                        <div className="bank-card-top">

                                            <span>
                                                {account.accountType} Account
                                            </span>

                                            <CreditCard size={26} />

                                        </div>

                                        <p>Available Balance</p>

                                        <h2>
                                            {formatMoney(account.balance)}
                                        </h2>

                                        <div className="account-number">
                                            •••• •••• {
                                                account.accountNumber.slice(-4)
                                            }
                                        </div>

                                        <div className="bank-card-bottom">

                                            <span>
                                                Account ID: {account.id}
                                            </span>

                                            <span>
                                                {account.isActive
                                                    ? "Active"
                                                    : "Frozen"}
                                            </span>

                                        </div>

                                    </div>

                                    <div className="customer-account-actions">

                                        <button
                                            className="withdraw-btn"
                                            disabled={
                                                !account.isActive ||
                                                processing
                                            }
                                            onClick={() => {
                                                setSelectedAccount(account);
                                                setAmount("");
                                                setError("");
                                            }}
                                        >
                                            <ArrowUpRight size={18} />
                                            Withdraw Money
                                        </button>

                                    </div>

                                </div>

                            ))}

                            {accounts.length === 0 && (

                                <div className="panel">

                                    <h3>No accounts available</h3>

                                    <p className="page-subtitle">
                                        Open your first bank account.
                                    </p>

                                    <button
                                        className="primary-btn"
                                        onClick={() =>
                                            setShowCreateModal(true)}
                                    >
                                        <PlusCircle size={18} />
                                        Open Account
                                    </button>

                                </div>

                            )}

                        </div>

                    )}

                </div>

            </main>

            {/* Create Account Modal */}

            {showCreateModal && (

                <div className="modal-overlay">

                    <div className="modal-card"
                         role="dialog"
                         aria-modal="true"
                         aria-label="Open bank account">

                        <h2>Open Bank Account</h2>

                        <p className="page-subtitle">
                            Select your preferred account type.
                        </p>

                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}

                        <form onSubmit={createAccount}>

                            <label>Account Type</label>

                            <select
                                className="form-select"
                                value={accountType}
                                onChange={e =>
                                    setAccountType(e.target.value)}
                            >

                                <option value="Savings">
                                    Savings Account
                                </option>

                                <option value="Current">
                                    Current Account
                                </option>

                            </select>

                            <div className="account-info-box">

                                <p>Opening Balance: ₹0</p>

                                <p>
                                    Minimum withdrawal balance: {
                                        accountType === "Savings"
                                            ? "₹1,000" : "₹0"
                                    }
                                </p>

                            </div>

                            <button
                                className="login-button"
                                disabled={processing}
                            >
                                {processing
                                    ? "Creating..."
                                    : "Create Account"}
                            </button>

                            <button
                                type="button"
                                className="cancel-btn"
                                disabled={processing}
                                onClick={() => {
                                    setShowCreateModal(false);
                                    setError("");
                                }}
                            >
                                Cancel
                            </button>

                        </form>

                    </div>

                </div>

            )}

            {/* Withdrawal Modal */}

            {selectedAccount && (

                <div className="modal-overlay">

                    <div className="modal-card"
                         role="dialog"
                         aria-modal="true"
                         aria-label="Withdraw money">

                        <h2>Withdraw Money</h2>

                        <p className="page-subtitle">
                            Account ID: {selectedAccount.id}
                        </p>

                        <div className="account-info-box">

                            <p>Available Balance</p>

                            <h2>
                                {formatMoney(selectedAccount.balance)}
                            </h2>

                        </div>

                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleWithdraw}>

                            <label>Withdrawal Amount (₹)</label>

                            <div className="input-group">

                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={amount}
                                    placeholder="Enter amount"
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
                                    : "Confirm Withdrawal"}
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