import type { InferSelectModel } from "drizzle-orm";
import type { todos } from "@/db/schema";

type TodoRow = InferSelectModel<typeof todos>;

// API から JSON で受け取るため、日時は文字列になる
export type Todo = Omit<TodoRow, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string;
};
