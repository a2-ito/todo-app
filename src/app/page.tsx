"use client";

import { useEffect, useState } from "react";
import TodoCard from "@/components/TodoCard";
import TodoForm from "@/components/TodoForm";
import FilterBar from "@/components/FilterBar";
import type { Todo } from "@/types/todo";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/todos")
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Todo の取得に失敗しました（${res.status}）`);
        }
        setTodos(await res.json());
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : "Todo の取得に失敗しました");
      });
  }, []);

  const filtered = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
      if (!res.ok) {
        setError(`Todo の削除に失敗しました（${res.status}）`);
        return;
      }
    } catch (e: unknown) {
      setError(
        `Todo の削除に失敗しました（${e instanceof Error ? e.message : "不明なエラー"}）`,
      );
      return;
    }
    setError(null);
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const handleUpdate = (updated: Todo) => {
    setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const handleAdd = (todo: Todo) => {
    setTodos((prev) => [todo, ...prev]);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl text-gray-400 font-bold mb-6 text-center">
        Todo App
      </h1>

      <TodoForm onAdd={handleAdd} />
      <FilterBar filter={filter} setFilter={setFilter} />

      {error && <div className="text-center text-red-600 mb-4">{error}</div>}

      {filtered.length === 0 && (
        <div className="text-center text-gray-400 mt-10">Todo がありません</div>
      )}

      <div className="space-y-4">
        {filtered.map((todo) => (
          <TodoCard
            key={todo.id}
            todo={todo}
            onDelete={handleDelete}
            onUpdate={handleUpdate}
          />
        ))}
      </div>
    </div>
  );
}
