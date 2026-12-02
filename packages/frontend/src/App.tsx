import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

import ErrorBoundary from './components/ErrorBoundary';
import Navigation from './components/Navigation';
import AddProduct from './pages/AddProduct';
import Login from './pages/Login';
import ProductList from './pages/ProductList';
import Register from './pages/Register';
import UserList from './pages/UserList';
import './styles/index.css';

/**
 * Catches errors thrown by a page without breaking the navigation bar.
 * The boundary resets itself when the user navigates to another route.
 */
function RouteErrorBoundary({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  return <ErrorBoundary resetKeys={[location.pathname]}>{children}</ErrorBoundary>;
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(!!localStorage.getItem('token'));

  React.useEffect(() => {
    const handleStorageChange = () => {
      setIsAuthenticated(!!localStorage.getItem('token'));
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const refreshAuth = React.useCallback(() => {
    setIsAuthenticated(!!localStorage.getItem('token'));
  }, []);

  return (
    <BrowserRouter>
      <div className="bg-[#f5f5f5] p-5">
        {isAuthenticated && <Navigation onLogout={refreshAuth} />}
        <main>
          <RouteErrorBoundary>
            <Routes>
              <Route path="/login" element={<Login onLogin={refreshAuth} />} />
              <Route path="/register" element={<Register />} />
              <Route path="/users" element={<UserList />} />
              <Route path="/products" element={<ProductList />} />
              <Route path="/add-product" element={<AddProduct />} />
              <Route
                path="/"
                element={isAuthenticated ? <Navigate to="/products" replace /> : <Navigate to="/login" replace />}
              />
            </Routes>
          </RouteErrorBoundary>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
