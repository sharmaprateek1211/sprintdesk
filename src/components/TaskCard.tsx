import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Calendar, UserRound } from "lucide-react";

import type { Task, User } from "../types";

interface TaskCardProps {
  task: Task;
  user?: User;
  onOpen: (task: Task) => void;
}

const priorityClasses = {
  high: "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300",
  medium:
    "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
  low: "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300",
} as const;

export function TaskCard({
  task,
  user,
  onOpen,
}: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
  });

  const priorityClass =
    priorityClasses[task.priority as keyof typeof priorityClasses] ??
    priorityClasses.low;

  return (
    <article
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      {...attributes}
      {...listeners}
      role="button"
      tabIndex={0}
      aria-label={`Open task: ${task.title}`}
      onClick={() => onOpen(task)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(task);
        }
      }}
      className={[
        "cursor-grab rounded-xl border border-slate-200 bg-white p-3 shadow-sm",
        "transition-shadow hover:shadow-md",
        "focus:outline-none focus:ring-2 focus:ring-blue-500",
        "dark:border-slate-700 dark:bg-slate-900",
        isDragging ? "opacity-50" : "",
      ].join(" ")}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          {task.title}
        </h3>

        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${priorityClass}`}
        >
          {task.priority}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="flex min-w-0 items-center gap-1">
          <UserRound size={13} aria-hidden="true" />
          <span className="truncate">
            {user?.name || "Unassigned"}
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-1">
          <Calendar size={13} aria-hidden="true" />
          <span>{task.dueDate}</span>
        </span>
      </div>
    </article>
  );
}