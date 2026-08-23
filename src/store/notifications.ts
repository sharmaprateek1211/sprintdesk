import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { Notification } from '../types';

interface NotificationState {
  items: Notification[];
  merge: (items: Notification[]) => void;
  read: (id: number) => void;
  readAll: () => void;
}

export const useNotificationStore =
  create<NotificationState>()(
    persist(
      (set) => ({
        items: [],

        merge: (items) =>
          set((state) => {
            const existingIds = new Set(
              state.items.map((item) => item.id),
            );

            const newItems = items.filter(
              (item) => !existingIds.has(item.id),
            );

            return {
              items: [...state.items, ...newItems]
                .sort(
                  (a, b) =>
                    +new Date(b.createdAt) -
                    +new Date(a.createdAt),
                )
                .slice(0, 100),
            };
          }),

        read: (id) =>
          set((state) => ({
            items: state.items.map((item) =>
              item.id === id
                ? {
                    ...item,
                    read: true,
                  }
                : item,
            ),
          })),

        readAll: () =>
          set((state) => ({
            items: state.items.map((item) => ({
              ...item,
              read: true,
            })),
          })),
      }),
      {
        name: 'sprintdesk_notifications',
      },
    ),
  );