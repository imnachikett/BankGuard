import { UserCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {

    const { user } = useAuth();

    return (
        <header className="navbar">

            <div>
                <h3>BankGuard Portal</h3>
                <p>Banking & Fraud Prevention System</p>
            </div>

            <div className="navbar-user">

                <UserCircle size={32} />

                <div>
                    <strong>{user?.username}</strong>
                    <p>{user?.role}</p>
                </div>

            </div>

        </header>
    );
}