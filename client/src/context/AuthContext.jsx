import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  AUTH_TOKEN_KEY,
  fetchAuthConfig,
  fetchCurrentUser,
  googleLoginUser,
  loginUser,
  registerUser,
  setUnauthorizedHandler,
} from '../services/api';

const AuthContext = createContext(null);

const isValidGoogleClientId = (val) => {
  const id = (val || '').trim();
  return (
    Boolean(id) &&
    id !== 'your_google_oauth_client_id' &&
    !id.includes('your-copied-id') &&
    !id.startsWith('GOOGLE_CLIENT_ID=')
  );
};

const getInitialGoogleClientId = () => {
  const envId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
  return isValidGoogleClientId(envId) ? envId : '';
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() =>
    localStorage.getItem(AUTH_TOKEN_KEY)
  );
  const [authLoading, setAuthLoading] = useState(() =>
    Boolean(localStorage.getItem(AUTH_TOKEN_KEY))
  );
  const [googleClientId, setGoogleClientId] = useState(getInitialGoogleClientId);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    if (googleClientId) return;
    fetchAuthConfig()
      .then((res) => {
        if (isValidGoogleClientId(res?.googleClientId)) {
          setGoogleClientId(res.googleClientId.trim());
        }
      })
      .catch(() => {
        // Ignore if backend is offline; login/register will show server connection message
      });
  }, [googleClientId]);

  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);
      try {
        const res = await fetchCurrentUser();
        setUser(res.user);
      } catch {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        setToken(null);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    verifySession();
  }, [token]);

  const persistSession = (newToken, nextUser) => {
    localStorage.setItem(AUTH_TOKEN_KEY, newToken);
    setToken(newToken);
    setUser(nextUser);
  };

  const login = async (credentials) => {
    const res = await loginUser(credentials);
    persistSession(res.token, res.user);
    return res;
  };

  const register = async (details) => {
    const res = await registerUser(details);
    persistSession(res.token, res.user);
    return res;
  };

  const loginWithGoogle = async (credential) => {
    const res = await googleLoginUser(credential);
    persistSession(res.token, res.user);
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        googleClientId,
        isAuthenticated: Boolean(user && token),
        authLoading,
        login,
        register,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
};
