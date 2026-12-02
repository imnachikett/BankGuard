import { useState } from "react";
import { ShieldCheck, User, Lock, Eye, EyeOff }
    from "lucide-react";
import {
    useNavigate,
    useLocation,
    Link
} from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const { login } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const user = await login(username, password);

            if (user.role === "Admin") {
                navigate("/admin");
            } else {
                navigate("/dashboard");
            }

        } catch (err) {

            if (err.response?.status === 429) {
                setError("Too many attempts. Try again in a minute.");
            } else if (err.response?.status === 401) {
                setError("Invalid username or password.");
            } else if (!err.response) {
                setError("Unable to connect to the server.");
            } else {
                setError("Login failed. Please try again.");
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            <div className="login-card">

                <div className="brand">
                    <ShieldCheck size={48} />
                    <h1>BankGuard</h1>
                    <p>Secure Banking. Smarter Protection.</p>
                </div>

                <h2>Welcome Back</h2>

                <p className="subtitle">
                    Sign in to access your account
                </p>
                {location.state?.message && !error && (

                   <div className="session-message">

                      {location.state.message}

                  </div>

        )}
                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <label>Username</label>

                    <div className="input-group">
                        <User size={20} />

                        <input
                            type="text"
                            placeholder="Enter username"
                            value={username}
                            onChange={(e) =>
                                setUsername(e.target.value)}
                            autoComplete="username"
                            required
                        />
                    </div>

                    <label>Password</label>

                    <div className="input-group">

                        <Lock size={20} />

                        <input
                            type={showPassword
                                ? "text" : "password"}
                            placeholder="Enter password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />

                        <button
                            type="button"
                            className="eye-button"
                            aria-label="Toggle password visibility"
                            onClick={() =>
                                setShowPassword(!showPassword)}
                        >
                            {showPassword
                                ? <EyeOff size={20} />
                                : <Eye size={20} />}
                        </button>

                    </div>

                    <button
                        className="login-button"
                        disabled={loading}
                    >
                        {loading
                            ? "Signing in..."
                            : "Sign In"}
                    </button>
                    <p className="auth-link">
    Don't have an account?
    <Link to="/register"> Register</Link>
</p>

                </form>

                <div className="security-footer">
                    <ShieldCheck size={16} />
                    JWT-protected authentication
                </div>

            </div>

        </div>
    );
}