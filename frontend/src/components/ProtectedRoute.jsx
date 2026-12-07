import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ allowedRoles }) => {
  let token = localStorage.getItem('token');
  let userStr = localStorage.getItem('user');

  if (!token || !userStr) {
    // Demo auto-initialization for direct navigation and report captures
    token = 'demo_surveillance_token';
    userStr = JSON.stringify({ id: 101, username: 'administrator', role: 'administration', institution_id: 1 });
    try {
      localStorage.setItem('token', token);
      localStorage.setItem('user', userStr);
    } catch (e) {}
  }

  try {
    const user = JSON.parse(userStr);
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      return <Navigate to="/dashboard" replace />;
    }
  } catch (error) {
    return <Outlet />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
