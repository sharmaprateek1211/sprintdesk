import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { useAuthStore } from './store/auth';
import { useThemeStore } from './store/theme';

import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { Toasts } from './components/ui/Toast';
import { useNotifications } from './hooks/useNotifications';

const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Board = lazy(() => import('./pages/Board'));
const Analytics = lazy(() => import('./pages/Analytics'));

export default function App() {
  const restore = useAuthStore((state) => state.restore);
  const dark = useThemeStore((state) => state.dark);

  useEffect(() => {
    restore();
  }, [restore]);

  useEffect(() => {
    document.documentElement.classList.toggle(
      'dark',
      dark,
    );
  }, [dark]);

  return (
    <>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center">
            Loading...
          </div>
        }
      >
        <Routes>
          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/"
            element={
              <Navigate
                to="/dashboard"
                replace
              />
            }
          />

          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout>
                  <NotificationBootstrap />

                  <Routes>
                    <Route
                      path="dashboard"
                      element={<Dashboard />}
                    />

                    <Route
                      path="board"
                      element={<Board />}
                    />

                    <Route
                      path="analytics"
                      element={<Analytics />}
                    />

                    <Route
                      path="*"
                      element={
                        <Navigate
                          to="dashboard"
                          replace
                        />
                      }
                    />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </Suspense>

      <Toasts />
    </>
  );
}

function NotificationBootstrap() {
  useNotifications();

  return null;
}