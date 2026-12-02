import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import api from "../api/axios";

export default function Register() {

    const navigate = useNavigate();

    const [form, setForm] = useState({
        username: "",
        password: "",
        name: "",
        email: "",
        phone: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await api.post("/auth/register", form);

            navigate("/login");

        } catch (err) {

            const data = err.response?.data;

            setError(
                typeof data === "string"
                    ? data
                    : data?.message || "Registration failed"
            );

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
                    <p>Create your banking profile</p>
                </div>

                <h2>Create Account</h2>

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    {[
                        ["name", "Full Name", "text"],
                        ["username", "Username", "text"],
                        ["email", "Email", "email"],
                        ["phone", "Phone Number", "tel"],
                        ["password", "Password", "password"]
                    ].map(([name, label, type]) => (

                        <div key={name}>

                            <label>{label}</label>

                            <div className="input-group">

                                <input
                                    name={name}
                                    type={type}
                                    value={form[name]}
                                    onChange={handleChange}
                                    placeholder={label}
                                    minLength={
                                        name === "password"
                                            ? 12
                                            : name === "username"
                                                ? 3 : undefined
                                    }
                                    required
                                />

                            </div>

                        </div>
                    ))}

                    <button
                        className="login-button"
                        disabled={loading}
                    >
                        {loading
                            ? "Creating account..."
                            : "Register"}
                    </button>

                </form>

                <p className="auth-link">
                    Already registered?
                    <Link to="/login"> Sign In</Link>
                </p>

            </div>

        </div>
    );
}