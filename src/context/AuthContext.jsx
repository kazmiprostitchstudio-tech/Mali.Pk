
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

const demoUsers = [
  {
    name: 'Mali Admin',
    email: 'admin@mali.pk',
    password: 'Mali123',
    role: 'superadmin',
  },
  {
    name: 'Ahmed Khan',
    email: 'gardener@mali.pk',
    password: 'Garden123',
    role: 'gardener',
  },
  {
    name: 'Mali Nursery Vendor',
    email: 'vendor@mali.pk',
    password: 'Vendor123',
    role: 'nurseryvendor',
  },
  {
    name: 'Mali Plant Doctor',
    email: 'doctor@mali.pk',
    password: 'Doctor123',
    role: 'plantdoctor',
  },
  {
    name: 'Mali Customer',
    email: 'customer@mali.pk',
    password: 'Customer123',
    role: 'customer',
  },
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('maliUser');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      localStorage.removeItem('maliUser');
      return null;
    }
  });

  const login = async (email, password) => {
    const matchedUser = demoUsers.find(
      (item) =>
        item.email === email.trim().toLowerCase() &&
        item.password === password
    );

    if (!matchedUser) {
      throw new Error('Invalid email or password');
    }

    const loggedInUser = {
      name: matchedUser.name,
      email: matchedUser.email,
      role: matchedUser.role,
    };

    localStorage.setItem('maliUser', JSON.stringify(loggedInUser));
    setUser(loggedInUser);

    return loggedInUser;
  };

  const logout = () => {
    localStorage.removeItem('maliUser');
    localStorage.removeItem('maliToken');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
