import {
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";

import CustomerDashboard from "./pages/CustomerDashboard";
import AdminDashboard from "./pages/AdminDashboard";

import Accounts from "./pages/Accounts";
import AdminAccounts from "./pages/AdminAccounts";

import Transfer from "./pages/Transfer";
import Transactions from "./pages/Transactions";
import FraudAlerts from "./pages/FraudAlerts";

import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {

    return (

        <Routes>

            <Route
                path="/"
                element={<Navigate to="/login" replace />}
            />

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />

            {/* Customer Routes */}

            <Route path="/dashboard" element={
                <ProtectedRoute role="Customer">
                    <CustomerDashboard />
                </ProtectedRoute>
            } />

            <Route path="/accounts" element={
                <ProtectedRoute role="Customer">
                    <Accounts />
                </ProtectedRoute>
            } />

            <Route path="/transfer" element={
                <ProtectedRoute role="Customer">
                    <Transfer />
                </ProtectedRoute>
            } />

            <Route path="/transactions" element={
                <ProtectedRoute role="Customer">
                    <Transactions />
                </ProtectedRoute>
            } />

            {/* Admin Routes */}

            <Route path="/admin" element={
                <ProtectedRoute role="Admin">
                    <AdminDashboard />
                </ProtectedRoute>
            } />

            <Route path="/admin/accounts" element={
                <ProtectedRoute role="Admin">
                    <AdminAccounts />
                </ProtectedRoute>
            } />

            <Route path="/admin/fraud" element={
                <ProtectedRoute role="Admin">
                    <FraudAlerts />
                </ProtectedRoute>
            } />

            <Route path="/admin/transactions" element={
                <ProtectedRoute role="Admin">
                    <Transactions />
                </ProtectedRoute>
            } />

            {/* Invalid Route */}

            <Route path="*" element={
                <Navigate to="/login" replace />
            } />

        </Routes>
    );
}