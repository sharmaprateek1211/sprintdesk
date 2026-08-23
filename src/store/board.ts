import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { Task, TaskStatus } from '../types';

interface BoardState {
  tasks: Task[];
  initialized: boolean;
  setInitial: (tasks: Task[]) => void;
  add: (task: Task) => void;
  update: (id: number, properties: Partial<Task>) => void;
  remove: (id: number) => void;
  move: (
    id: number,
    status: TaskStatus,
    index: number,
  ) => void;
}

export const useBoardStore = create<BoardState>()(
  persist(
    (set) => ({
      tasks: [],
      initialized: false,

      setInitial: (tasks) =>
        set((state) =>
          state.initialized
            ? state
            : {
                tasks,
                initialized: true,
              },
        ),

      add: (task) =>
        set((state) => ({
          tasks: [...state.tasks, task],
        })),

      update: (id, properties) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? {
                  ...task,
                  ...properties,
                  updatedAt: new Date().toISOString(),
                }
              : task,
          ),
        })),

      remove: (id) =>
        set((state) => ({
          tasks: state.tasks.filter(
            (task) => task.id !== id,
          ),
        })),

      move: (id, status, index) =>
        set((state) => {
          const movingTask = state.tasks.find(
            (task) => task.id === id,
          );

          if (!movingTask) {
            return state;
          }

          const otherTasks = state.tasks.filter(
            (task) => task.id !== id,
          );

          const columnTasks = otherTasks
            .filter((task) => task.status === status)
            .sort((a, b) => a.order - b.order);

          const updatedTask: Task = {
            ...movingTask,
            status,
            order: index + 1,
            completedAt:
              status === 'done'
                ? movingTask.completedAt ||
                  new Date().toISOString()
                : null,
            updatedAt: new Date().toISOString(),
          };

          columnTasks.splice(index, 0, updatedTask);

          const reorderedColumn = columnTasks.map(
            (task, position) => ({
              ...task,
              order: position + 1,
            }),
          );

          const reorderedMap = new Map(
            reorderedColumn.map((task) => [
              task.id,
              task,
            ]),
          );

          return {
            tasks: otherTasks
              .map((task) =>
                task.status === status
                  ? reorderedMap.get(task.id) || task
                  : task,
              )
              .concat(
                reorderedColumn.filter(
                  (task) =>
                    !otherTasks.some(
                      (existingTask) =>
                        existingTask.id === task.id,
                    ),
                ),
              ),
          };
        }),
    }),
    {
      name: 'sprintdesk_board',
    },
  ),
);