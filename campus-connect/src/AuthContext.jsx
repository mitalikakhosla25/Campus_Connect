import { createContext, useContext, useEffect, useState } from 'react';
import { getToken, saveToken, clearToken, loginUser, registerUser, getMe } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(() => Boolean(getToken()));

    // Check saved login when app starts
    useEffect(() => {
        if (!getToken()) return;

        getMe()
            .then(setUser)
            .catch(() => clearToken())
            .finally(() => setLoading(false));
    }, []);

    // Login
    async function login(email, password) {
        const data = await loginUser({ email, password });
        saveToken(data.token);
        setUser(data.user);
    }

    // Register
    async function register(name, email, password) {
        const data = await registerUser({ name, email, password });
        saveToken(data.token);
        setUser(data.user);
    }

    // Logout
    function logout() {
        clearToken();
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

// Access authentication anywhere
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext);
}
