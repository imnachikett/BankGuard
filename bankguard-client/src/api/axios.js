import axios from "axios";

const api = axios.create({
   baseURL: import.meta.env.VITE_API_URL,

    headers: {
        "Content-Type": "application/json"
    }
});

// Request Interceptor
api.interceptors.request.use(

    (config) => {

        const token = sessionStorage.getItem("token");

        if (token) {
            config.headers.Authorization = "Bearer " + token;
        }

        return config;
    },

    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor
api.interceptors.response.use(

    (response) => {
        return response;
    },

    (error) => {

        const status = error.response?.status;

        const url = error.config?.url || "";

        const isAuthRequest =
            url.includes("/auth/login") ||
            url.includes("/auth/register");

        if (
            status === 401 &&
            !isAuthRequest &&
            sessionStorage.getItem("token")
        ) {

            sessionStorage.removeItem("token");
            sessionStorage.removeItem("user");

            window.dispatchEvent(
                new Event("session-expired")
            );
        }

        return Promise.reject(error);
    }
);

export default api;