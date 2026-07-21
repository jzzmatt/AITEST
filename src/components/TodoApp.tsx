"use client";

import { FormEvent, useId, useState, useSyncExternalStore } from "react";

type Todo = {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
};

type Filter = "all" | "active" | "completed";

const STORAGE_KEY = "nextjs-todo-app";

let memoryTodos: Todo[] | null = null;
let listeners: Array<() => void> = [];

function loadTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Todo[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getTodos(): Todo[] {
  if (memoryTodos === null) {
    memoryTodos = loadTodos();
  }
  return memoryTodos;
}

function emit() {
  for (const listener of listeners) listener();
}

function setTodos(updater: Todo[] | ((prev: Todo[]) => Todo[])) {
  const prev = getTodos();
  memoryTodos = typeof updater === "function" ? updater(prev) : updater;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryTodos));
  emit();
}

function subscribe(listener: () => void) {
  listeners = [...listeners, listener];
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

function getServerTodos(): Todo[] {
  return [];
}

export default function TodoApp() {
  const inputId = useId();
  const todos = useSyncExternalStore(subscribe, getTodos, getServerTodos);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const remaining = todos.filter((t) => !t.completed).length;
  const completedCount = todos.length - remaining;

  const visible = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  function addTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    setTodos((prev) => [
      {
        id: crypto.randomUUID(),
        text: trimmed,
        completed: false,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    setText("");
  }

  function toggleTodo(id: string) {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  }

  function deleteTodo(id: string) {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }

  function clearCompleted() {
    setTodos((prev) => prev.filter((todo) => !todo.completed));
  }

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "active", label: "Active" },
    { value: "completed", label: "Done" },
  ];

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-8 px-5 py-14 sm:py-20">
      <header className="animate-fade-up text-center sm:text-left">
        <p className="font-[family-name:var(--font-syne)] text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
          Todo
        </p>
        <p className="mt-2 text-base text-muted">
          Capture tasks, check them off, and keep going.
        </p>
      </header>

      <form
        onSubmit={addTodo}
        className="animate-fade-up flex gap-2"
        style={{ animationDelay: "120ms" }}
      >
        <label htmlFor={inputId} className="sr-only">
          New task
        </label>
        <input
          id={inputId}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What needs doing?"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-xl border border-border bg-surface px-4 py-3 text-base text-foreground outline-none backdrop-blur-sm transition placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent-soft"
        />
        <button
          type="submit"
          className="shrink-0 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-[0.98]"
        >
          Add
        </button>
      </form>

      <section
        className="animate-fade-up overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow)] backdrop-blur-sm"
        style={{ animationDelay: "180ms" }}
        aria-label="Task list"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div
            className="flex gap-1 rounded-lg bg-accent-soft p-1"
            role="tablist"
            aria-label="Filter tasks"
          >
            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={filter === item.value}
                onClick={() => setFilter(item.value)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                  filter === item.value
                    ? "bg-surface-solid text-foreground shadow-sm"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <p className="text-sm text-muted tabular-nums">{remaining} left</p>
        </div>

        <ul className="divide-y divide-border">
          {visible.length === 0 && (
            <li className="px-4 py-10 text-center text-sm text-muted">
              {todos.length === 0
                ? "No tasks yet. Add one above."
                : filter === "active"
                  ? "Nothing left to do."
                  : "No completed tasks."}
            </li>
          )}

          {visible.map((todo) => (
            <li
              key={todo.id}
              className="group flex items-center gap-3 px-4 py-3.5 transition hover:bg-white/40"
            >
              <button
                type="button"
                onClick={() => toggleTodo(todo.id)}
                aria-label={
                  todo.completed
                    ? `Mark "${todo.text}" as active`
                    : `Mark "${todo.text}" as done`
                }
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${
                  todo.completed
                    ? "animate-check-pop border-accent bg-accent text-white"
                    : "border-border bg-white/60 hover:border-accent"
                }`}
              >
                {todo.completed && (
                  <svg
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    aria-hidden
                  >
                    <path
                      d="M3.5 8.5 6.5 11.5 12.5 4.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>

              <span
                className={`min-w-0 flex-1 text-[15px] leading-snug transition ${
                  todo.completed
                    ? "text-muted line-through decoration-muted/50"
                    : "text-foreground"
                }`}
              >
                {todo.text}
              </span>

              <button
                type="button"
                onClick={() => deleteTodo(todo.id)}
                aria-label={`Delete "${todo.text}"`}
                className="rounded-lg px-2.5 py-1.5 text-sm text-muted opacity-0 transition group-hover:opacity-100 hover:bg-danger-soft hover:text-danger focus-visible:opacity-100"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>

        {completedCount > 0 && (
          <div className="flex justify-end border-t border-border px-4 py-3">
            <button
              type="button"
              onClick={clearCompleted}
              className="text-sm font-medium text-muted transition hover:text-danger"
            >
              Clear completed ({completedCount})
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
