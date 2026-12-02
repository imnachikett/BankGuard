import {
    ShieldCheck,
    LayoutDashboard,
    Wallet,
    ArrowLeftRight,
    Receipt,
    ShieldAlert,
    LogOut
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {

    const { user, logout } = useAuth();

    const customerLinks = [
        { name: "Dashboard", path: "/dashboard",
          icon: LayoutDashboard },

        { name: "Accounts", path: "/accounts",
          icon: Wallet },

        { name: "Transfer Money", path: "/transfer",
          icon: ArrowLeftRight },

        { name: "Transactions", path: "/transactions",
          icon: Receipt }
    ];

    const adminLinks = [
        { name: "Dashboard", path: "/admin",
          icon: LayoutDashboard },

        { name: "Manage Accounts", path: "/admin/accounts",
          icon: Wallet },

        { name: "Fraud Alerts", path: "/admin/fraud",
          icon: ShieldAlert },

        { name: "Transactions", path: "/admin/transactions",
          icon: Receipt }
    ];

    const links = user?.role === "Admin"
        ? adminLinks : customerLinks;

    return (
        <aside className="sidebar">

            <div className="sidebar-brand">
                <ShieldCheck size={32} />
                <h2>BankGuard</h2>
            </div>

            <div className="sidebar-role">
                {user?.role} Portal
            </div>

            <nav className="sidebar-nav">

                {links.map(({ name, path, icon: Icon }) => (

                    <NavLink
                        key={path}
                        to={path}
                        end
                        className={({ isActive }) =>
                            isActive
                                ? "nav-item active"
                                : "nav-item"
                        }
                    >
                        <Icon size={20} />
                        {name}
                    </NavLink>

                ))}

            </nav>

            <button
                className="logout-button"
                onClick={logout}
            >
                <LogOut size={20} />
                Logout
            </button>

        </aside>
    );
}