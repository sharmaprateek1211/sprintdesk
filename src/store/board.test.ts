import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { useBoardStore } from './board';
import type { Task } from '../types';

const createTask = (id: number): Task => ({
  id,
  title: `T${id}`,
  description: '',
  status: 'backlog',
  priority: 'medium',
  assigneeId: 1,
  dueDate: '2026-08-20',
  sprintId: 3,
  order: id,
  createdAt: '',
  completedAt: null,
  updatedAt: '',
});

beforeEach(() => {
  useBoardStore.setState({
    tasks: [],
    initialized: false,
  });
});

describe('board store', () => {
  it('adds a task', () => {
    useBoardStore.getState().add(createTask(1));

    expect(useBoardStore.getState().tasks).toHaveLength(1);
  });

  it('moves a task', () => {
    useBoardStore
      .getState()
      .setInitial([createTask(1), createTask(2)]);

    useBoardStore.getState().move(1, 'done', 0);

    expect(
      useBoardStore
        .getState()
        .tasks.find((task) => task.id === 1)?.status,
    ).toBe('done');
  });

  it('deletes a task', () => {
    useBoardStore
      .getState()
      .setInitial([createTask(1)]);

    useBoardStore.getState().remove(1);

    expect(useBoardStore.getState().tasks).toHaveLength(0);
  });
});