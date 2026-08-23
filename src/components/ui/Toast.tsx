import { useToastStore } from "../../store/toast";

export function Toasts() {
  const items = useToastStore((state) => state.items);

  if (items.length === 0) {
    return null;
  }

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 p-4 sm:w-auto"
      aria-live="polite"
      aria-atomic="false"
    >
      {items.map((toast) => {
        const backgroundClass =
          toast.type === "error"
            ? "bg-red-600"
            : toast.type === "success"
              ? "bg-green-600"
              : "bg-slate-900";

        return (
          <div
            key={toast.id}
            role={toast.type === "error" ? "alert" : "status"}
            className={`min-w-64 rounded-lg px-4 py-3 text-sm text-white shadow-lg ${backgroundClass}`}
          >
            {toast.message}
          </div>
        );
      })}
    </div>
  );
}