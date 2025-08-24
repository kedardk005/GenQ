import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PageTransition, FadeTransition } from './components/PageTransition';
import { ScrollProgressBar, SmoothScrollWrapper, FloatingScrollElements } from './components/ScrollEffects';
import Login from './pages/Login';
import Home from './pages/Home';
import Result from './pages/Result';
import Ootd from './pages/Ootd';
import { AnimatePresence } from './utils/AnimatePresence';

function AppContent() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/login"
          element={
            <FadeTransition>
              <Login />
            </FadeTransition>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <PageTransition>
                <Home />
              </PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/result"
          element={
            <ProtectedRoute>
              <PageTransition>
                <Result />
              </PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/ootd"
          element={
            <ProtectedRoute>
              <PageTransition>
                <Ootd />
              </PageTransition>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <AuthProvider>
      <SmoothScrollWrapper>
        <ScrollProgressBar />
        <FloatingScrollElements />
        <AppContent />
      </SmoothScrollWrapper>
    </AuthProvider>
  );
}

export default App;
