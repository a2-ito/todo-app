"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Todo } from "@/types/todo";

export default function TodoDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [todo, setTodo] = useState<Todo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetch(`/api/todos/${id}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(
            res.status === 404
              ? "Todo が見つかりません"
              : `Todo の取得に失敗しました（${res.status}）`,
          );
        }
        setTodo(await res.json());
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : "Todo の取得に失敗しました");
      });
  }, [id]);

  // 失敗したら画面に残ってエラーを表示する。成功したときだけ一覧に戻る
  const send = async (init: RequestInit, label: string) => {
    setActionError(null);
    try {
      const res = await fetch(`/api/todos/${id}`, init);
      if (!res.ok) {
        setActionError(`${label}に失敗しました（${res.status}）`);
        return;
      }
    } catch (e: unknown) {
      setActionError(
        `${label}に失敗しました（${e instanceof Error ? e.message : "不明なエラー"}）`,
      );
      return;
    }
    router.push("/");
  };

  const update = () =>
    send({ method: "PUT", body: JSON.stringify(todo) }, "更新");

  const remove = () => send({ method: "DELETE" }, "削除");

  if (error) return <div>{error}</div>;
  if (!todo) return <div>Loading...</div>;

  return (
    <div>
      <input
        value={todo.title}
        onChange={(e) => setTodo({ ...todo, title: e.target.value })}
      />
      <textarea
        value={todo.description ?? ""}
        onChange={(e) => setTodo({ ...todo, description: e.target.value })}
      />
      <label>
        完了
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={(e) => setTodo({ ...todo, completed: e.target.checked })}
        />
      </label>

      {actionError && <p>{actionError}</p>}
      <button onClick={update}>更新</button>
      <button onClick={remove}>削除</button>
    </div>
  );
}
