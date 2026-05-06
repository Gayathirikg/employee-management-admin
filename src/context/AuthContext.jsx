import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(
    localStorage.getItem('adminToken') || localStorage.getItem('employeeToken')
  );
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem('employeeData') || 'null')
  );

  const login = (tkn, employee) => {
    if (employee) {
      // Employee login
      localStorage.setItem('employeeToken', tkn);
      localStorage.setItem('employeeData', JSON.stringify(employee));
    } else {
      // Admin login
      localStorage.setItem('adminToken', tkn);
    }
    setToken(tkn);
    setUser(employee || null);
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('employeeToken');
    localStorage.removeItem('employeeData');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);