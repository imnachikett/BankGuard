import { useEffect, useState } from "react";

import {
    Users,
    Wallet,
    IndianRupee,
    ArrowLeftRight,
    ShieldAlert,
    Lock,
    ShieldCheck,
    RefreshCw
} from "lucide-react";

import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from "recharts";

import { Link } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../api/axios";

export default function AdminDashboard() {

    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {

        setLoading(true);
        setError("");

        try {

            const response = await api.get("/admin/dashboard");

            setStats(response.data);

        } catch (err) {

            if (err.response?.status === 401) {
                setError("Session expired. Please login again.");
            } else if (err.response?.status === 403) {
                setError("Access denied.");
            } else {
                setError("Unable to load dashboard statistics.");
            }

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const formatMoney = (amount) =>
        Number(amount).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR"
        });

    const cards = stats ? [

        {
            title: "Total Customers",
            value: stats.totalCustomers,
            icon: Users,
            color: "#38bdf8"
        },
        {
            title: "Total Accounts",
            value: stats.totalAccounts,
            icon: Wallet,
            color: "#818cf8"
        },
        {
            title: "Total Balance",
            value: formatMoney(stats.totalBalance),
            icon: IndianRupee,
            color: "#22c55e"
        },
        {
            title: "Total Transactions",
            value: stats.totalTransactions,
            icon: ArrowLeftRight,
            color: "#a78bfa"
        },
        {
            title: "Active Accounts",
            value: stats.activeAccounts,
            icon: ShieldCheck,
            color: "#22c55e"
        },
        {
            title: "Frozen Accounts",
            value: stats.frozenAccounts,
            icon: Lock,
            color: "#f97316"
        },
        {
            title: "Total Fraud Alerts",
            value: stats.totalFraudAlerts,
            icon: ShieldAlert,
            color: "#ef4444"
        },
        {
            title: "Pending Alerts",
            value: stats.pendingAlerts,
            icon: ShieldAlert,
            color: "#eab308"
        }

    ] : [];

    const fraudData = stats ? [

        {
            name: "Pending",
            value: stats.pendingAlerts,
            color: "#f59e0b"
        },
        {
            name: "Confirmed",
            value: stats.confirmedAlerts,
            color: "#ef4444"
        },
        {
            name: "Dismissed",
            value: stats.dismissedAlerts,
            color: "#22c55e"
        }

    ] : [];

    const accountData = stats ? [

        {
            name: "Active",
            value: stats.activeAccounts,
            color: "#22c55e"
        },
        {
            name: "Frozen",
            value: stats.frozenAccounts,
            color: "#ef4444"
        }

    ] : [];

    return (
        <div className="dashboard-layout">

            <Sidebar />

            <main className="main-content">

                <Navbar />

                <div className="dashboard-content">

                    <div className="dashboard-heading">

                        <div>
                            <h1>Admin Dashboard</h1>

                            <p className="page-subtitle">
                                Banking operations and fraud monitoring
                            </p>
                        </div>

                        <button
                            className="refresh-button"
                            onClick={fetchDashboard}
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

                    {loading ? (

                        <p>Loading dashboard...</p>

                    ) : stats && !error ? (

                        <>

                            <div className="admin-stats-grid">

                                {cards.map(
                                    ({ title, value, icon: Icon, color }) => (

                                    <div
                                        className="admin-stat-card"
                                        key={title}
                                    >

                                        <div
                                            className="stat-icon"
                                            style={{
                                                color: color,
                                                backgroundColor:
                                                    `${color}15`
                                            }}
                                        >
                                            <Icon size={24} />
                                        </div>

                                        <p>{title}</p>

                                        <h2>{value}</h2>

                                    </div>

                                ))}

                            </div>

                            <div className="charts-grid">

                                <div className="chart-panel">

                                    <h2>Fraud Alert Analytics</h2>

                                    <p className="chart-subtitle">
                                        Distribution of fraud alert statuses
                                    </p>

                                    {stats.totalFraudAlerts === 0 ? (

                                        <div className="empty-chart">
                                            No fraud alerts recorded
                                        </div>

                                    ) : (

                                        <ResponsiveContainer
                                            width="100%"
                                            height={260}
                                        >

                                            <PieChart>

                                                <Pie
                                                    data={fraudData}
                                                    dataKey="value"
                                                    nameKey="name"
                                                    innerRadius={65}
                                                    outerRadius={100}
                                                    paddingAngle={3}
                                                    stroke="none"
                                                >

                                                    {fraudData.map(item => (

                                                        <Cell
                                                            key={item.name}
                                                            fill={item.color}
                                                        />

                                                    ))}

                                                </Pie>

                                                <Tooltip />

                                            </PieChart>

                                        </ResponsiveContainer>

                                    )}

                                    <div className="chart-legend">

                                        {fraudData.map(item => (

                                            <div key={item.name}>

                                                <span
                                                    className="legend-dot"
                                                    style={{
                                                        background: item.color
                                                    }}
                                                />

                                                {item.name}: {item.value}

                                            </div>

                                        ))}

                                    </div>

                                </div>

                                <div className="chart-panel">

                                    <h2>Account Status</h2>

                                    <p className="chart-subtitle">
                                        Active versus frozen accounts
                                    </p>

                                    <ResponsiveContainer
                                        width="100%"
                                        height={260}
                                    >

                                        <BarChart data={accountData}>

                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                stroke="#263449"
                                            />

                                            <XAxis
                                                dataKey="name"
                                                stroke="#94a3b8"
                                            />

                                            <YAxis
                                                stroke="#94a3b8"
                                                allowDecimals={false}
                                            />

                                            <Tooltip />

                                            <Bar
                                                dataKey="value"
                                                radius={[8, 8, 0, 0]}
                                                barSize={55}
                                            >

                                                {accountData.map(item => (

                                                    <Cell
                                                        key={item.name}
                                                        fill={item.color}
                                                    />

                                                ))}

                                            </Bar>

                                        </BarChart>

                                    </ResponsiveContainer>

                                </div>

                            </div>

                            <h2 className="section-title">
                                Quick Actions
                            </h2>

                            <div className="quick-actions">

                                <Link to="/admin/accounts">
                                    <Wallet />
                                    Manage Accounts
                                </Link>

                                <Link to="/admin/fraud">
                                    <ShieldAlert />
                                    Review Fraud Alerts
                                </Link>

                                <Link to="/admin/transactions">
                                    <ArrowLeftRight />
                                    View Transactions
                                </Link>

                            </div>

                        </>

                    ) : null}

                </div>

            </main>

        </div>
    );
}