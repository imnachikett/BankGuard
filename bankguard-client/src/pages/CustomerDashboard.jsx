import { useState, useEffect } from "react";
import {
    Wallet,
    CreditCard,
    ArrowLeftRight,
    ShieldCheck,
    Receipt
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../api/axios";

export default function CustomerDashboard() {

    const { user } = useAuth();

    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchAccounts = async () => {

            try {

                const response =
                    await api.get("/account/myaccounts");

                setAccounts(response.data);

            } catch {

                setError("Unable to load your accounts.");

            } finally {

                setLoading(false);
            }
        };

        fetchAccounts();

    }, []);

    const totalBalance = accounts.reduce(
        (total, account) => total + account.balance,
        0
    );

    const activeAccounts = accounts.filter(
        account => account.isActive
    ).length;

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

                    <h1>Welcome back, {user?.username}</h1>

                    <p className="page-subtitle">
                        Manage your finances securely.
                    </p>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    {loading ? (

                        <p>Loading accounts...</p>

                    ) : (

                        <>

                            <div className="stats-grid">

                                <div className="stat-card">

                                    <Wallet size={26} />

                                    <p>Total Balance</p>

                                    <h2>
                                        {formatMoney(totalBalance)}
                                    </h2>

                                </div>

                                <div className="stat-card">

                                    <CreditCard size={26} />

                                    <p>Total Accounts</p>

                                    <h2>{accounts.length}</h2>

                                </div>

                                <div className="stat-card">

                                    <ShieldCheck size={26} />

                                    <p>Active Accounts</p>

                                    <h2>{activeAccounts}</h2>

                                </div>

                            </div>

                            <h2 className="section-title">
                                Your Bank Accounts
                            </h2>

                            <div className="accounts-grid">

                                {accounts.length === 0 && (

                                    <div className="panel">

                                        <p>No bank accounts yet.</p>

                                        <Link to="/accounts">
                                            Open an account
                                        </Link>

                                    </div>
                                )}

                                {accounts.map(account => (

                                    <div
                                        className="bank-card"
                                        key={account.id}
                                    >

                                        <div className="bank-card-top">

                                            <span>
                                                {account.accountType}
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
                                ))}

                            </div>

                            <h2 className="section-title">
                                Quick Actions
                            </h2>

                            <div className="quick-actions">

                                <Link to="/transfer">
                                    <ArrowLeftRight />
                                    Transfer Money
                                </Link>

                                <Link to="/transactions">
                                    <Receipt />
                                    Transaction History
                                </Link>

                                <Link to="/accounts">
                                    <Wallet />
                                    Manage Accounts
                                </Link>

                            </div>

                        </>
                    )}

                </div>

            </main>

        </div>
    );
}