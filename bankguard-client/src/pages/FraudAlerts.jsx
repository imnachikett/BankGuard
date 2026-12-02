import { useEffect, useState } from "react";
import {
    ShieldAlert,
    Clock,
    CheckCircle,
    XCircle,
    RefreshCw
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../api/axios";

export default function FraudAlerts() {

    const [alerts, setAlerts] = useState([]);
    const [filter, setFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedAlert, setSelectedAlert] = useState(null);
    const [status, setStatus] = useState("Confirmed");
    const [reviewNote, setReviewNote] = useState("");
    const [processing, setProcessing] = useState(false);

    // Fetch fraud alerts
    const fetchAlerts = async () => {

        setLoading(true);

        try {

            const response = await api.get("/fraudalert");

            setAlerts(response.data);

        } catch (err) {

            setError(
                err.response?.status === 401
                    ? "Session expired. Please login again."
                    : "Unable to load fraud alerts."
            );

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
    }, []);

    // Review fraud alert
    const handleReview = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        if (!reviewNote.trim()) {
            setError("Review note is required.");
            return;
        }

        setProcessing(true);

        try {

            const response = await api.put(
                `/fraudalert/${selectedAlert.id}/review`,
                {
                    status,
                    reviewNote: reviewNote.trim()
                }
            );

            setSuccess(response.data.message);

            setSelectedAlert(null);
            setReviewNote("");

            await fetchAlerts();

        } catch (err) {

            const data = err.response?.data;

            setError(
                typeof data === "string"
                    ? data
                    : data?.message || "Review failed."
            );

        } finally {

            setProcessing(false);
        }
    };

    // Filter alerts
    const filteredAlerts = alerts.filter(alert =>
        filter === "All" || alert.status === filter
    );

    const stats = [
        {
            name: "Total Alerts",
            value: alerts.length,
            icon: ShieldAlert,
            color: "#38bdf8"
        },
        {
            name: "Pending",
            value: alerts.filter(
                a => a.status === "Pending"
            ).length,
            icon: Clock,
            color: "#f59e0b"
        },
        {
            name: "Confirmed",
            value: alerts.filter(
                a => a.status === "Confirmed"
            ).length,
            icon: CheckCircle,
            color: "#ef4444"
        },
        {
            name: "Dismissed",
            value: alerts.filter(
                a => a.status === "Dismissed"
            ).length,
            icon: XCircle,
            color: "#22c55e"
        }
    ];

    const formatMoney = (amount) =>
        Number(amount).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR"
        });

    const getRiskColor = (score) => {

        if (score >= 80) return "#ef4444";
        if (score >= 50) return "#f59e0b";

        return "#22c55e";
    };

    return (
        <div className="dashboard-layout">

            <Sidebar />

            <main className="main-content">

                <Navbar />

                <div className="dashboard-content">

                    <div className="dashboard-heading">

                        <div>
                            <h1>Fraud Alert Management</h1>

                            <p className="page-subtitle">
                                Monitor and investigate suspicious transactions
                            </p>
                        </div>

                        <button
                            className="refresh-button"
                            disabled={loading || processing}
                            onClick={() => {
                                setError("");
                                fetchAlerts();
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

                    {/* Statistics */}

                    <div className="admin-stats-grid">

                        {stats.map(
                            ({ name, value, icon: Icon, color }) => (

                            <div
                                className="admin-stat-card"
                                key={name}
                            >

                                <div
                                    className="stat-icon"
                                    style={{
                                        color,
                                        backgroundColor: `${color}15`
                                    }}
                                >
                                    <Icon size={24} />
                                </div>

                                <p>{name}</p>

                                <h2>{value}</h2>

                            </div>

                        ))}

                    </div>

                    {/* Fraud alerts table */}

                    <div className="table-panel">

                        <div className="table-heading">

                            <h2>Suspicious Transactions</h2>

                            <div className="filter-tabs">

                                {[
                                    "All",
                                    "Pending",
                                    "Confirmed",
                                    "Dismissed"
                                ].map(item => (

                                    <button
                                        key={item}
                                        className={
                                            filter === item
                                                ? "filter-btn selected"
                                                : "filter-btn"
                                        }
                                        onClick={() => setFilter(item)}
                                    >
                                        {item}
                                    </button>

                                ))}

                            </div>

                        </div>

                        {loading ? (

                            <p>Loading fraud alerts...</p>

                        ) : (

                            <div className="table-wrapper">

                                <table className="data-table">

                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Account</th>
                                            <th>Type</th>
                                            <th>Amount</th>
                                            <th>Reason</th>
                                            <th>Risk Score</th>
                                            <th>Status</th>
                                            <th>Date</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {filteredAlerts.map(alert => (

                                            <tr key={alert.id}>

                                                <td>#{alert.id}</td>

                                                <td>
                                                    {alert.accountId}
                                                </td>

                                                <td>
                                                    {alert.transactionType}
                                                </td>

                                                <td>
                                                    {formatMoney(alert.amount)}
                                                </td>

                                                <td className="fraud-reason">
                                                    {alert.reason}
                                                </td>

                                                <td>

                                                    <div className="risk-score">

                                                        <strong style={{
                                                            color: getRiskColor(
                                                                alert.riskScore)
                                                        }}>
                                                            {alert.riskScore}/100
                                                        </strong>

                                                        <div className="risk-track">

                                                            <div
                                                                className="risk-fill"
                                                                style={{
                                                                    width:
                                                                        `${alert.riskScore}%`,
                                                                    background:
                                                                        getRiskColor(
                                                                            alert.riskScore)
                                                                }}
                                                            />

                                                        </div>

                                                    </div>

                                                </td>

                                                <td>

                                                    <span className={
                                                        `fraud-status ${alert.status.toLowerCase()}`
                                                    }>
                                                        {alert.status}
                                                    </span>

                                                </td>

                                                <td>
                                                    {new Date(
                                                        alert.createdAt
                                                    ).toLocaleString("en-IN")}
                                                </td>

                                                <td>

                                                    {alert.status === "Pending" ? (

                                                        <button
                                                            className="review-btn"
                                                            disabled={processing}
                                                            onClick={() => {
                                                                setSelectedAlert(alert);
                                                                setStatus("Confirmed");
                                                                setReviewNote("");
                                                                setError("");
                                                            }}
                                                        >
                                                            Review
                                                        </button>

                                                    ) : (

                                                        <span className="reviewed-text"
                                                            title={alert.reviewNote || ""}
                                                        >
                                                            Reviewed
                                                        </span>

                                                    )}

                                                </td>

                                            </tr>

                                        ))}

                                        {filteredAlerts.length === 0 && (

                                            <tr>
                                                <td colSpan="9">
                                                    No fraud alerts found.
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

            {/* Review Modal */}

            {selectedAlert && (

                <div className="modal-overlay">

                    <div className="modal-card"
                         role="dialog"
                         aria-modal="true"
                         aria-label="Review fraud alert">

                        <h2>Review Fraud Alert</h2>

                        <p className="page-subtitle">
                            Alert #{selectedAlert.id}
                        </p>

                        <div className="alert-details">

                            <p>
                                Account ID: {selectedAlert.accountId}
                            </p>

                            <p>
                                Amount: {formatMoney(selectedAlert.amount)}
                            </p>

                            <p>
                                Reason: {selectedAlert.reason}
                            </p>

                            <p>
                                Risk Score: {selectedAlert.riskScore}/100
                            </p>

                        </div>

                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleReview}>

                            <label>Review Decision</label>

                            <select
                                className="form-select"
                                value={status}
                                onChange={e =>
                                    setStatus(e.target.value)}
                            >
                                <option value="Confirmed">
                                    Confirm Fraud
                                </option>

                                <option value="Dismissed">
                                    Dismiss Alert
                                </option>
                            </select>

                            <label>Investigation Note</label>

                            <textarea
                                className="form-textarea"
                                placeholder="Enter investigation details..."
                                value={reviewNote}
                                onChange={e =>
                                    setReviewNote(e.target.value)}
                                rows="4"
                                required
                            />

                            <button
                                className="login-button"
                                disabled={processing}
                            >
                                {processing
                                    ? "Saving..."
                                    : "Submit Review"}
                            </button>

                            <button
                                type="button"
                                className="cancel-btn"
                                disabled={processing}
                                onClick={() => {
                                    setSelectedAlert(null);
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