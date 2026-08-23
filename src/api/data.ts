import type { MockData, Task } from "../types";

export async function getMockData(): Promise<MockData> {
  const response = await fetch("/mock-data.json");

  if (!response.ok) {
    throw new Error("Unable to load application data");
  }

  return response.json() as Promise<MockData>;
}

export const taskApi = {
  list: async (): Promise<Task[]> => {
    const data = await getMockData();
    return data.tasks.slice(0, 30);
  },

  save: async (tasks: Task[]): Promise<Task[]> => {
    return tasks;
  },
};

export interface Notification {
  userId: number;
  id: number;
  title: string;
  body: string;
}

export async function getNotifications(): Promise<Notification[]> {
  const response = await fetch(
    "https://jsonplaceholder.typicode.com/posts?_limit=5"
  );

  if (!response.ok) {
    throw new Error("Notification polling failed");
  }

  return response.json() as Promise<Notification[]>;
}