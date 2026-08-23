import { FormEvent, useState } from 'react';
import {
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { Kanban, ShieldCheck } from 'lucide-react';

import { useAuthStore } from '../store/auth';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export default function Login() {
  const user = useAuthStore((state) => state.user);
  const login = useAuthStore((state) => state.login);

  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('emilys');
  const [password, setPassword] = useState('emilyspass');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setBusy(true);
    setError('');

    try {
      await login(username, password);

      const from =
        (location.state as { from?: string } | null)?.from ||
        '/dashboard';

      navigate(from, {
        replace: true,
      });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Login failed',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100 p-4 dark:from-slate-950 dark:to-slate-900">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 w-fit rounded-2xl bg-blue-600 p-3 text-white">
            <Kanban size={30} />
          </div>

          <h1 className="text-2xl font-bold">
            SprintDesk
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Sprint management dashboard
          </p>
        </div>

        <div className="space-y-4">
          <Input
            label="Username"
            value={username}
            onChange={(event) =>
              setUsername(event.target.value)
            }
            autoComplete="username"
            required
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
            autoComplete="current-password"
            required
          />

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={busy}
          >
            {busy ? 'Signing in...' : 'Sign in'}
          </Button>
        </div>

        <div className="mt-6 flex gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          <ShieldCheck size={16} />
          <span>
            DummyJSON authentication is used for this
            assignment.
          </span>
        </div>
      </form>
    </div>
  );
}