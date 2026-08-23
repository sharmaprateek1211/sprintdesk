import { useEffect, useMemo, useState } from 'react';
import {
  closestCorners,
  DndContext,
  DragEndEvent,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { MessageSquare, Plus, Trash2 } from 'lucide-react';

import { useMockData } from '../hooks/useMockData';
import { useBoardStore } from '../store/board';
import { useToast } from '../store/toast';
import type {
  Comment,
  Priority,
  Task,
  TaskStatus,
  User,
} from '../types';

import { TaskCard } from '../components/TaskCard';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/Select';

const columns: [TaskStatus, string][] = [
  ['backlog', 'Backlog'],
  ['in-progress', 'In Progress'],
  ['review', 'Review'],
  ['done', 'Done'],
];

export default function Board() {
  const query = useMockData();

  const users = query.data?.users || [];

  const tasks = useBoardStore((state) => state.tasks);
  const initialize = useBoardStore((state) => state.setInitial);
  const move = useBoardStore((state) => state.move);
  const add = useBoardStore((state) => state.add);
  const update = useBoardStore((state) => state.update);
  const remove = useBoardStore((state) => state.remove);

  const { toast } = useToast();

  const [selected, setSelected] = useState<Task | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [priority, setPriority] = useState('all');
  const [assignee, setAssignee] = useState('all');

  useEffect(() => {
    if (query.data) {
      initialize(query.data.tasks.slice(0, 30));
    }
  }, [query.data, initialize]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
  );

  const visibleTasks = useMemo(() => {
    return tasks.filter(
      (task) =>
        (priority === 'all' || task.priority === priority) &&
        (assignee === 'all' || String(task.assigneeId) === assignee),
    );
  }, [tasks, priority, assignee]);

  const handleDragEnd = (event: DragEndEvent) => {
    if (!event.over) return;

    const taskId = Number(event.active.id);
    const sourceTask = tasks.find((task) => task.id === taskId);

    if (!sourceTask) return;

    const overTask = tasks.find(
      (task) => task.id === Number(event.over?.id),
    );

    if (overTask) {
      move(
        taskId,
        overTask.status,
        Math.max(0, overTask.order - 1),
      );

      toast('Task moved', 'success');
      return;
    }

    const targetStatus = event.over.id as TaskStatus;

    if (columns.some(([status]) => status === targetStatus)) {
      const targetOrder = tasks.filter(
        (task) => task.status === targetStatus,
      ).length;

      move(taskId, targetStatus, targetOrder);
      toast('Task moved', 'success');
    }
  };

  const handleCreateTask = (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const now = new Date().toISOString();

    add({
      id: Date.now(),
      title: String(form.get('title')),
      description: String(form.get('description') || ''),
      status: String(form.get('status')) as TaskStatus,
      priority: String(form.get('priority')) as Priority,
      assigneeId: Number(form.get('assignee')),
      dueDate: String(form.get('dueDate')),
      sprintId: 3,
      order: visibleTasks.length + 1,
      createdAt: now,
      completedAt: null,
      updatedAt: now,
    });

    setCreateOpen(false);
    toast('Task created', 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Sprint Board</h1>
          <p className="text-sm text-slate-500">
            Drag tasks between columns and reorder them.
          </p>
        </div>

        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 inline" size={16} />
          New task
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <Select
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
        >
          <option value="all">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </Select>

        <Select
          value={assignee}
          onChange={(event) => setAssignee(event.target.value)}
        >
          <option value="all">All assignees</option>

          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </Select>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
      >
        <div className="grid min-w-[1000px] grid-cols-4 gap-4 overflow-x-auto pb-4">
          {columns.map(([status, label]) => (
            <Column
              key={status}
              status={status}
              label={label}
              tasks={visibleTasks
                .filter((task) => task.status === status)
                .sort((a, b) => a.order - b.order)}
              users={users}
              onOpen={setSelected}
            />
          ))}
        </div>
      </DndContext>

      {selected && (
        <TaskDrawer
          task={selected}
          users={users}
          comments={
            query.data?.comments.filter(
              (comment) => comment.taskId === selected.id,
            ) || []
          }
          onClose={() => setSelected(null)}
          onUpdate={(properties) => {
            update(selected.id, properties);
            setSelected({
              ...selected,
              ...properties,
            });
          }}
          onDelete={() => {
            remove(selected.id);
            setSelected(null);
            toast('Task deleted', 'success');
          }}
        />
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create task"
      >
        <form
          onSubmit={handleCreateTask}
          className="space-y-4"
        >
          <Input
            name="title"
            label="Title"
            required
          />

          <Input
            name="description"
            label="Description"
          />

          <Select
            name="priority"
            label="Priority"
            defaultValue="medium"
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </Select>

          <Select
            name="assignee"
            label="Assignee"
            defaultValue={users[0]?.id}
          >
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </Select>

          <Select
            name="status"
            label="Status"
            defaultValue="backlog"
          >
            <option value="backlog">Backlog</option>
            <option value="in-progress">In Progress</option>
            <option value="review">Review</option>
            <option value="done">Done</option>
          </Select>

          <Input
            name="dueDate"
            label="Due date"
            type="date"
            required
          />

          <Button className="w-full" type="submit">
            Create task
          </Button>
        </form>
      </Modal>
    </div>
  );
}

function Column({
  status,
  label,
  tasks,
  users,
  onOpen,
}: {
  status: TaskStatus;
  label: string;
  tasks: Task[];
  users: User[];
  onOpen: (task: Task) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  return (
    <section
      ref={setNodeRef}
      className={`min-h-[500px] rounded-2xl p-3 dark:bg-slate-900/70 ${
        isOver
          ? 'bg-blue-50 dark:bg-blue-950/30'
          : 'bg-slate-100'
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-bold">{label}</h2>

        <span className="rounded-full bg-white px-2 py-1 text-xs dark:bg-slate-800">
          {tasks.length}
        </span>
      </div>

      <SortableContext
        items={tasks.map((task) => task.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              user={users.find(
                (user) => user.id === task.assigneeId,
              )}
              onOpen={onOpen}
            />
          ))}
        </div>
      </SortableContext>
    </section>
  );
}

function TaskDrawer({
  task,
  users,
  comments,
  onClose,
  onUpdate,
  onDelete,
}: {
  task: Task;
  users: User[];
  comments: Comment[];
  onClose: () => void;
  onUpdate: (properties: Partial<Task>) => void;
  onDelete: () => void;
}) {
  const [description, setDescription] = useState(task.description);
  const [comment, setComment] = useState('');

  const author = users[0];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <aside className="absolute right-0 top-0 h-full w-full max-w-lg overflow-auto bg-white p-6 shadow-2xl dark:bg-slate-900">
        <div className="mb-6 flex justify-between">
          <h2 className="text-xl font-bold">
            Task details
          </h2>

          <button
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          <Input
            label="Title"
            value={task.title}
            onChange={(event) =>
              onUpdate({
                title: event.target.value,
              })
            }
          />

          <Input
            label="Description"
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
            onBlur={() =>
              onUpdate({
                description,
              })
            }
          />

          <Select
            label="Priority"
            value={task.priority}
            onChange={(event) =>
              onUpdate({
                priority: event.target.value as Priority,
              })
            }
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </Select>

          <Select
            label="Assignee"
            value={task.assigneeId}
            onChange={(event) =>
              onUpdate({
                assigneeId: Number(event.target.value),
              })
            }
          >
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </Select>

          <Input
            label="Due date"
            type="date"
            value={task.dueDate}
            onChange={(event) =>
              onUpdate({
                dueDate: event.target.value,
              })
            }
          />

          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
            <h3 className="mb-3 flex items-center gap-2 font-bold">
              <MessageSquare size={17} />
              Comments
            </h3>

            <div className="space-y-3">
              {comments.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-800"
                >
                  <b>
                    {users.find(
                      (user) => user.id === item.authorId,
                    )?.name || 'User'}
                  </b>

                  <p className="mt-1 text-slate-600 dark:text-slate-300">
                    {item.message}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-3 flex gap-2">
              <Input
                aria-label="Add comment"
                value={comment}
                onChange={(event) =>
                  setComment(event.target.value)
                }
                placeholder="Add a comment..."
              />

              <Button
                disabled={!comment.trim()}
                onClick={() => setComment('')}
              >
                Add
              </Button>
            </div>

            {author && (
              <p className="mt-2 text-[11px] text-slate-500">
                Comments are represented by the supplied mock data
                in this frontend-only implementation.
              </p>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => {
                if (confirm('Delete this task?')) {
                  onDelete();
                }
              }}
            >
              <Trash2
                className="mr-2 inline"
                size={16}
              />
              Delete
            </Button>

            <Button
              variant="secondary"
              onClick={onClose}
            >
              Close
            </Button>
          </div>
        </div>
      </aside>
    </div>
  );
}