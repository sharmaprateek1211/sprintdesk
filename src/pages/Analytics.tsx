import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useBoardStore } from '../store/board';
import { useMockData } from '../hooks/useMockData';

export default function Analytics() {
  const query = useMockData();
  const storeTasks = useBoardStore((state) => state.tasks);

  const tasks = useMemo(
    () =>
      storeTasks.length
        ? storeTasks
        : query.data?.tasks.slice(0, 30) || [],
    [storeTasks, query.data?.tasks],
  );

  const users = useMemo(
    () => query.data?.users || [],
    [query.data?.users],
  );

  const status = useMemo(
    () =>
      ['backlog', 'in-progress', 'review', 'done'].map((status) => ({
        name: status,
        value: tasks.filter((task) => task.status === status).length,
      })),
    [tasks],
  );

  const priority = useMemo(
    () =>
      ['high', 'medium', 'low'].map((priority) => ({
        name: priority,
        backlog: tasks.filter(
          (task) =>
            task.priority === priority && task.status === 'backlog',
        ).length,
        inProgress: tasks.filter(
          (task) =>
            task.priority === priority &&
            task.status === 'in-progress',
        ).length,
        review: tasks.filter(
          (task) =>
            task.priority === priority && task.status === 'review',
        ).length,
        done: tasks.filter(
          (task) => task.priority === priority && task.status === 'done',
        ).length,
      })),
    [tasks],
  );

  const velocity = useMemo(
    () =>
      [1, 2, 3].map((sprint) => ({
        name: `Sprint ${sprint}`,
        completed: tasks.filter(
          (task) => task.sprintId === sprint && task.status === 'done',
        ).length,
      })),
    [tasks],
  );

  const trend = useMemo(() => {
    const completionDates = tasks.reduce<Record<string, number>>(
      (accumulator, task) => {
        const date = task.completedAt?.slice(0, 10);

        if (date) {
          accumulator[date] = (accumulator[date] || 0) + 1;
        }

        return accumulator;
      },
      {},
    );

    return Object.entries(completionDates)
      .sort()
      .map(([date, count]) => ({
        date,
        count,
      }));
  }, [tasks]);

  const assignees = useMemo(
    () =>
      users.map((user) => ({
        name: user.name.split(' ')[0],
        tasks: tasks.filter((task) => task.assigneeId === user.id).length,
      })),
    [tasks, users],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-sm text-slate-500">
          Live metrics derived from the current board state.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Chart title="Sprint Velocity">
          <ResponsiveContainer>
            <BarChart data={velocity}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="completed" />
            </BarChart>
          </ResponsiveContainer>
        </Chart>

        <Chart title="Task Status">
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={status}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label
              >
                {status.map((_, index) => (
                  <Cell key={index} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Chart>

        <Chart title="Priority Breakdown">
          <ResponsiveContainer>
            <BarChart data={priority}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="backlog" stackId="a" />
              <Bar dataKey="inProgress" stackId="a" />
              <Bar dataKey="review" stackId="a" />
              <Bar dataKey="done" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </Chart>

        <Chart title="Completion Trend">
          <ResponsiveContainer>
            <LineChart data={trend}>
              <XAxis dataKey="date" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="count"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </Chart>

        <Chart title="Tasks by Assignee">
          <ResponsiveContainer>
            <BarChart data={assignees}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="tasks" />
            </BarChart>
          </ResponsiveContainer>
        </Chart>
      </div>
    </div>
  );
}

function Chart({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="h-80 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-2 font-bold">{title}</h2>

      <div className="h-[calc(100%-2rem)]">
        {children}
      </div>
    </section>
  );
}