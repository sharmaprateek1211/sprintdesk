import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastState {
  items: Toast[];
  add: (message: string, type?: ToastType) => void;
  remove: (id: number) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  items: [],

  add: (message, type = 'info') => {
    const id = Date.now() + Math.random();

    set((state) => ({
      items: [
        ...state.items,
        {
          id,
          message,
          type,
        },
      ],
    }));

    setTimeout(() => {
      set((state) => ({
        items: state.items.filter(
          (toast) => toast.id !== id,
        ),
      }));
    }, 3500);
  },

  remove: (id) =>
    set((state) => ({
      items: state.items.filter(
        (toast) => toast.id !== id,
      ),
    })),
}));

export const useToast = () => {
  const add = useToastStore((state) => state.add);

  return {
    toast: add,
  };
};