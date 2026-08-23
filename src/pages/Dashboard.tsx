import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  ListTodo,
  TrendingUp,
} from 'lucide-react';

import { useMockData } from '../hooks/useMockData';
import { useBoardStore } from '../store/board';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';

export default function Dashboard() {
  const query = useMockData();
  const storeTasks = useBoardStore((state) => state.tasks);

  const tasks = storeTasks.length
    ? storeTasks
    : query.data?.tasks.slice(0, 30) || [];

  if (query.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-56" />

        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton
              key={item}
              className="h-28"
            />
          ))}
        </div>
      </div>
    );
  }

  const stats = [
    ['Total Tasks', tasks.length, ListTodo],
    [
      'Completed',
      tasks.filter((task) => task.status === 'done').length,
      CheckCircle2,
    ],
    [
      'In Progress',
      tasks.filter((task) => task.status === 'in-progress').length,
      Clock3,
    ],
    [
      'High Priority',
      tasks.filter((task) => task.priority === 'high').length,
      TrendingUp,
    ],
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>

          <p className="text-sm text-slate-500">
            Sprint 3 overview and current delivery status.
          </p>
        </div>

        <Link to="/board">
          <Button>
            Open Board
            <ArrowRight
              className="ml-2 inline"
              size={16}
            />
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, value, Icon]) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-slate-500">
                {label}
              </span>

              <Icon
                className="text-blue-600"
                size={20}
              />
            </div>

            <div className="text-3xl font-bold">
              {value}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-lg font-bold">
          Recent tasks
        </h2>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {tasks.slice(0, 8).map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between gap-4 py-3"
            >
              <div>
                <p className="font-medium">
                  {task.title}
                </p>

                <p className="text-xs text-slate-500">
                  Due {task.dueDate}
                </p>
              </div>

              <span className="rounded-full bg-slate-100 px-2 py-1 text-xs dark:bg-slate-800">
                {task.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}