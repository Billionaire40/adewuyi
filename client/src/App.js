import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import SubmitForm from './pages/SubmitForm';
import MyForms from './pages/MyForms';
import SupervisorDashboard from './pages/SupervisorDashboard';
import './App.css';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const ProtectedRoute = ({ children, supervisorOnly = false }) => {
    if (!user) {
      return <Navigate to="/login" />;
    }
    if (supervisorOnly && user.role !== 'supervisor' && user.role !== 'admin') {
      return <Navigate to="/submit" />;
    }
    return children;
  };

  return (
    <Router>
      <div className="App">
        <Navbar user={user} setUser={setUser} />
        <Routes>
          <Route path="/" element={
            user ? (
              user.role === 'supervisor' || user.role === 'admin' ? (
                <Navigate to="/supervisor" />
              ) : (
                <Navigate to="/submit" />
              )
            ) : (
              <Navigate to="/login" />
            )
          } />
          <Route path="/login" element={
            user ? <Navigate to="/" /> : <Login setUser={setUser} />
          } />
          <Route path="/register" element={
            user ? <Navigate to="/" /> : <Register />
          } />
          <Route path="/submit" element={
            <ProtectedRoute>
              <SubmitForm />
            </ProtectedRoute>
          } />
          <Route path="/my-forms" element={
            <ProtectedRoute>
              <MyForms />
            </ProtectedRoute>
          } />
          <Route path="/supervisor" element={
            <ProtectedRoute supervisorOnly={true}>
              <SupervisorDashboard />
            </ProtectedRoute>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
