import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import { useNavigate } from "react-router-dom";

import api from "../api/axios";

const AuthContext = createContext(null);

// Extract JWT expiration time
function getTokenExpiry(token) {

    try {

        const payload = token
            .split(".")[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        const decoded = JSON.parse(atob(payload));

        return typeof decoded.exp === "number"
            ? decoded.exp * 1000
            : 0;

    } catch {

        return 0;
    }
}

// Check whether token is expired
function isTokenExpired(token) {

    if (!token) {
        return true;
    }

    return Date.now() >= getTokenExpiry(token);
}

export function AuthProvider({ children }) {

    const navigate = useNavigate();

    const [user, setUser] = useState(() => {

        const storedUser = sessionStorage.getItem("user");

        const token = sessionStorage.getItem("token");

        if (!storedUser || isTokenExpired(token)) {
            return null;
        }

        try {
            return JSON.parse(storedUser);
        } catch {
            return null;
        }
    });

    // Login
    const login = async (username, password) => {

        const response = await api.post("/auth/login", {
            username,
            password
        });

        const data = response.data;

        const loggedInUser = {

            username: data.username,
            role: data.role,
            customerId: data.customerId

        };

        sessionStorage.setItem("token", data.token);

        sessionStorage.setItem(
            "user",
            JSON.stringify(loggedInUser)
        );

        setUser(loggedInUser);

        return loggedInUser;
    };

    // Normal logout
    const logout = () => {

        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");

        setUser(null);

        navigate("/login", {
            replace: true
        });
    };

    // Handle expired sessions
    useEffect(() => {

        const handleSessionExpired = () => {

            sessionStorage.removeItem("token");
            sessionStorage.removeItem("user");

            setUser(null);

            navigate("/login", {

                replace: true,

                state: {
                    message: "Your session has expired. Please login again."
                }

            });
        };

        window.addEventListener(
            "session-expired",
            handleSessionExpired
        );

        const token = sessionStorage.getItem("token");

        let timer;

        if (token) {

            const expiryTime = getTokenExpiry(token);

            const remainingTime =
                expiryTime - Date.now();

            if (remainingTime <= 0) {

                handleSessionExpired();

            } else if (user) {

                timer = setTimeout(
                    handleSessionExpired,
                    remainingTime
                );

            }
        }

        return () => {

            clearTimeout(timer);

            window.removeEventListener(
                "session-expired",
                handleSessionExpired
            );
        };

    }, [user, navigate]);

    return (

        <AuthContext.Provider value={{

            user,
            login,
            logout

        }}>

            {children}

        </AuthContext.Provider>
    );
}

export function useAuth() {

    return useContext(AuthContext);
}