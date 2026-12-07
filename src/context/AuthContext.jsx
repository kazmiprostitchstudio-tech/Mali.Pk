
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    const savedAdmin = localStorage.getItem('maliAdmin');
    return savedAdmin ? JSON.parse(savedAdmin) : null;
  });

  const login = (email, password) => {
    if (
      email === 'admin@mali.pk' &&
      password === 'Mali@12345'
    ) {
      const adminData = {
        name: 'Super Admin',
        email,
        role: 'superadmin'
      };

      localStorage.setItem(
        'maliAdmin',
        JSON.stringify(adminData)
      );

      setAdmin(adminData);
      return true;
    }

    return false;
  };

  const logout = () => {
    localStorage.removeItem('maliAdmin');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
