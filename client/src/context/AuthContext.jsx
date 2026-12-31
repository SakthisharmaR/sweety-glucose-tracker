import {
    createContext,
    useContext,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

function getSavedUser() {
    try {
        const token = localStorage.getItem("sweety_token");
        const user = localStorage.getItem("sweety_user");

        return token && user ? JSON.parse(user) : null;
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(getSavedUser);

    const login = async (email, password) => {
        const response = await api.post("/auth/login", {
            email,
            password
        });

        const { token, user } = response.data;

        localStorage.setItem("sweety_token", token);
        localStorage.setItem(
            "sweety_user",
            JSON.stringify(user)
        );

        setUser(user);

        return user;
    };

    const register = async (name, email, password) => {
        const response = await api.post("/auth/register", {
            name,
            email,
            password
        });

        return response.data;
    };

    const logout = () => {
        localStorage.removeItem("sweety_token");
        localStorage.removeItem("sweety_user");

        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{ user, login, register, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext);
}