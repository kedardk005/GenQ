import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getToken } from '../utils/api';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { loading } = useAuth();
  const token = getToken();

  useEffect(() => {
    if (!loading && !token) {
      window.location.href = '/login';
    }
  }, [loading, token]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-950"></div>
      </div>
    );
  }

  if (!token) {
    return null;
  }

  return <>{children}</>;
};
