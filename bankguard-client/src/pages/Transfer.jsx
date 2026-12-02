import { useEffect, useState } from "react";
import { ArrowLeftRight, ShieldCheck } from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../api/axios";

export default function Transfer() {

    const [accounts, setAccounts] = useState([]);
    const [senderId, setSenderId] = useState("");
    const [receiverId, setReceiverId] = useState("");
    const [amount, setAmount] = useState("");

    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [receipt, setReceipt] = useState(null);

    const fetchAccounts = async () => {
        try {
            const response =
                await api.get("/account/myaccounts");

            setAccounts(response.data);
        }
        catch {
            setError("Unable to load your accounts.");
        }
        finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, []);

    const sender = accounts.find(
        a => a.id === Number(senderId)
    );

    const formatMoney = (value) =>
        Number(value).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR"
        });

    const handleTransfer = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");
        setReceipt(null);

        const transferAmount = Number(amount);

        if (!senderId || !receiverId) {
            setError("Enter sender and receiver accounts.");
            return;
        }

        if (Number(senderId) === Number(receiverId)) {
            setError("Cannot transfer to the same account.");
            return;
        }

        if (!Number.isFinite(transferAmount) ||
            transferAmount <= 0) {

            setError("Enter a valid amount.");
            return;
        }

        if (!window.confirm(
            `Transfer ${formatMoney(transferAmount)} ` +
            `to account #${receiverId}?`
        )) {
            return;
        }

        setProcessing(true);

        try {

            const response = await api.post(
                "/account/transfer",
                {
                    senderAccountId: Number(senderId),
                    receiverAccountId: Number(receiverId),
                    amount: transferAmount
                }
            );

            setSuccess(response.data.message);
            setReceipt(response.data.data);

            setReceiverId("");
            setAmount("");

            await fetchAccounts();

        }
        catch (err) {

            const data = err.response?.data;

            if (data?.data?.reason) {

                setError(
                    `${data.message}: ${data.data.reason}`
                );

            }
            else {

                setError(
                    typeof data === "string"
                        ? data
                        : data?.message ||
                          "Transfer failed."
                );
            }
        }
        finally {
            setProcessing(false);
        }
    };

    return (

        <div className="dashboard-layout">

            <Sidebar />

            <main className="main-content">

                <Navbar />

                <div className="dashboard-content">

                    <h1>Transfer Money</h1>

                    <p className="page-subtitle">
                        Send money securely to another bank account.
                    </p>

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

                    <div className="transfer-layout">

                        <div className="transfer-panel">

                            <div className="transfer-heading">
                                <ArrowLeftRight size={26} />
                                <h2>New Transfer</h2>
                            </div>

                            {loading ? (

                                <p>Loading accounts...</p>

                            ) : (

                                <form onSubmit={handleTransfer}>

                                    <label>From Account</label>

                                    <select
                                        className="form-select"
                                        value={senderId}
                                        onChange={e =>
                                            setSenderId(e.target.value)}
                                        required
                                    >

                                        <option value="">
                                            Select your account
                                        </option>

                                        {accounts
                                            .filter(a => a.isActive)
                                            .map(account => (

                                            <option
                                                key={account.id}
                                                value={account.id}
                                            >
                                                {account.accountType}
                                                {" - ID: "}
                                                {account.id}
                                                {" - "}
                                                {formatMoney(account.balance)}
                                            </option>

                                        ))}

                                    </select>

                                    {sender && (

                                        <div className="account-info-box">

                                            <p>Available Balance</p>

                                            <h2>
                                                {formatMoney(sender.balance)}
                                            </h2>

                                        </div>

                                    )}

                                    <label>Receiver Account ID</label>

                                    <div className="input-group">

                                        <input
                                            type="number"
                                            min="1"
                                            step="1"
                                            placeholder="Enter receiver account ID"
                                            value={receiverId}
                                            onChange={e =>
                                                setReceiverId(e.target.value)}
                                            required
                                        />

                                    </div>

                                    <label>Transfer Amount (₹)</label>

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
                                        disabled={processing || loading}
                                    >
                                        {processing
                                            ? "Processing..."
                                            : "Transfer Money"}
                                    </button>

                                </form>

                            )}

                        </div>

                        <div className="transfer-side">

                            <div className="panel">

                                <div className="transfer-heading">
                                    <ShieldCheck size={26} />
                                    <h2>Secure Transfer</h2>
                                </div>

                                <p className="security-description">
                                    Your transaction is monitored by
                                    BankGuard's fraud detection engine.
                                </p>

                                <div className="security-rule">
                                    ✓ Account ownership verification
                                </div>

                                <div className="security-rule">
                                    ✓ Insufficient balance protection
                                </div>

                                <div className="security-rule">
                                    ✓ Suspicious transaction detection
                                </div>

                                <div className="security-rule">
                                    ✓ Daily transaction monitoring
                                </div>

                                <div className="security-rule">
                                    ✓ Atomic database updates
                                </div>

                            </div>

                            {receipt && (

                                <div className="panel transfer-receipt">

                                    <ShieldCheck
                                        size={40}
                                        color="#22c55e"
                                    />

                                    <h2>Transfer Successful</h2>

                                    <h1>
                                        {formatMoney(
                                            receipt.transferredAmount
                                        )}
                                    </h1>

                                    <p>Reference Number</p>

                                    <strong className="reference-number">
                                        {receipt.referenceNumber}
                                    </strong>

                                    <p>Remaining Balance</p>

                                    <h2>
                                        {formatMoney(
                                            receipt.senderBalance
                                        )}
                                    </h2>

                                </div>

                            )}

                        </div>

                    </div>

                </div>

            </main>

        </div>
    );
}