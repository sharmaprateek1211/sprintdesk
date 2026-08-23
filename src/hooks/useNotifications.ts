import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getNotifications } from '../api/data';
import { useNotificationStore } from '../store/notifications';
import { useToast } from '../store/toast';

export function useNotifications() {
  const merge = useNotificationStore((state) => state.merge);
  const items = useNotificationStore((state) => state.items);
  const { toast } = useToast();

  const query = useQuery({
    queryKey: ['notifications'],
    queryFn: getNotifications,
    refetchInterval: 5000,
    refetchIntervalInBackground: false,
  });

  useEffect(() => {
    if (!query.data) return;

    const mapped = query.data.map((notification) => ({
      id: notification.id,
      title: notification.title,
      message: notification.body,
      type: 'system',
      read: false,
      createdAt: new Date().toISOString(),
    }));

    const existingIds = new Set(
      useNotificationStore.getState().items.map((notification) => notification.id),
    );

    const fresh = mapped.filter(
      (notification) => !existingIds.has(notification.id),
    );

    if (fresh.length) {
      toast(
        `${fresh.length} new notification${fresh.length > 1 ? 's' : ''}`,
      );
    }

    merge(mapped);
  }, [query.data, merge, toast]);

  return {
    items,
  };
}