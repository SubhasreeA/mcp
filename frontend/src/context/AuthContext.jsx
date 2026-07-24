import { createContext, useState, useEffect } from 'react';
import api from '../utils/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const checkLoggedIn = async () => {
      const userInfo = localStorage.getItem('userInfo');
      if (userInfo) {
        try {
          const { data } = await api.get('/auth/profile');
          const parsed = JSON.parse(userInfo);
          setUser({ ...data, token: parsed.token });
        } catch (err) {
          console.error('Session expired or invalid token', err);
          localStorage.removeItem('userInfo');
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkLoggedIn();
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setUser(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      return data;
    } catch (err) {
      const msg = err.response && err.response.data.message
        ? err.response.data.message
        : 'Login failed. Please check credentials.';
      setError(msg);
      throw new Error(msg);
    }
  };

  const register = async (userData) => {
    setError(null);
    try {
      const { data } = await api.post('/auth/register', userData);
      setUser(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      return data;
    } catch (err) {
      const msg = err.response && err.response.data.message
        ? err.response.data.message
        : 'Registration failed.';
      setError(msg);
      throw new Error(msg);
    }
  };

  const logout = () => {
    localStorage.removeItem('userInfo');
    setUser(null);
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const { data } = await api.put('/auth/change-password', { currentPassword, newPassword });
      return data.message;
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to update password');
    }
  };

  const forgotPassword = async (email, newPassword) => {
    try {
      const { data } = await api.post('/auth/forgot-password', { email, newPassword });
      return data.message;
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to reset password');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        error,
        login,
        register,
        logout,
        changePassword,
        forgotPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
