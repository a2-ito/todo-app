"use client";

import { useState } from "react";
import type { Todo } from "@/types/todo";

type Props = {
  onAdd: (todo: Todo) => void;
};

export default function TodoForm({ onAdd }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!title) return;

    let data: Todo;
    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        body: JSON.stringify({ title, description }),
      });

      if (!res.ok) {
        setError(`Todo の追加に失敗しました（${res.status}）`);
        return;
      }

      data = await res.json();
    } catch (e: unknown) {
      setError(
        `Todo の追加に失敗しました（${e instanceof Error ? e.message : "不明なエラー"}）`,
      );
      return;
    }

    setError(null);
    onAdd(data);
    setTitle("");
    setDescription("");
  };

  return (
    <div className="bg-white shadow-md rounded-xl p-4 mb-6">
      <input
        className="w-full border p-2 rounded mb-2"
        placeholder="タイトル"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        className="w-full border p-2 rounded mb-2"
        placeholder="説明"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
      <button
        onClick={submit}
        className="bg-blue-600 text-white px-4 py-2 rounded-lg"
      >
        追加
      </button>
    </div>
  );
}
