import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { login as apiLogin, refreshToken } from '../api/http';
import type { AuthUser } from '../types';

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  restore: () => Promise<void>;
  logout: () => void;
}

function normalizeUser(
  data: Partial<AuthUser> & Pick<AuthUser, 'id' | 'username'>,
): AuthUser {
  return {
    id: data.id,
    username: data.username,
    email: data.email ?? '',
    firstName: data.firstName ?? '',
    lastName: data.lastName ?? '',
    image: data.image ?? '',
  };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      loading: true,

      login: async (username, password) => {
        const data = await apiLogin(username, password);

        const nextUser = normalizeUser({
          id: data.id ?? 0,
          username: data.username ?? username,
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          image: data.image,
        });

        if (data.refreshToken) {
          localStorage.setItem(
            'sprintdesk_refresh_token',
            data.refreshToken,
          );
        }

        localStorage.setItem(
          'sprintdesk_last_user',
          JSON.stringify(nextUser),
        );

        set({
          user: nextUser,
          accessToken: data.accessToken,
        });
      },

      restore: async () => {
        set({ loading: true });

        const isValid = await refreshToken();

        if (!isValid) {
          localStorage.removeItem('sprintdesk_access_token_memory');
          localStorage.removeItem('sprintdesk_refresh_token');
          localStorage.removeItem('sprintdesk_last_user');

          set({
            user: null,
            accessToken: null,
            loading: false,
          });

          return;
        }

        const rawUser = localStorage.getItem('sprintdesk_last_user');

        if (rawUser) {
          try {
            const user = JSON.parse(rawUser) as Partial<AuthUser>;

            const normalizedUser = normalizeUser({
              id: user.id ?? 0,
              username: user.username ?? 'guest',
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
              image: user.image,
            });

            set({
              user: normalizedUser,
              accessToken: localStorage.getItem(
                'sprintdesk_access_token_memory',
              ),
            });
          } catch {
            set({
              user: null,
              accessToken: null,
            });
          }
        }

        set({ loading: false });
      },

      logout: () => {
        localStorage.removeItem('sprintdesk_access_token_memory');
        localStorage.removeItem('sprintdesk_refresh_token');
        localStorage.removeItem('sprintdesk_last_user');

        set({
          user: null,
          accessToken: null,
        });
      },
    }),
    {
      name: 'sprintdesk_auth',
      partialize: (state) => ({
        user: state.user,
      }),
    },
  ),
);