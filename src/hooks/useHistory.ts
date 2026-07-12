import { useCallback, useState } from "react";
import { loadFromStorage, saveToStorage } from "@/lib/storage";
import type { CalculatorInput, CalculatorResult } from "@/lib/calculator";

const HISTORY_KEY = "baojia:history:v1";
const MAX_RECORDS = 10;

export interface HistoryRecord {
  id: string;
  createdAt: number;
  input: CalculatorInput;
  result: CalculatorResult;
}

/**
 * 历史记录 Hook
 * 本地持久化最近 10 条计算记录
 */
export function useHistory() {
  const [records, setRecords] = useState<HistoryRecord[]>(() =>
    loadFromStorage<HistoryRecord[]>(HISTORY_KEY, []),
  );

  const add = useCallback((input: CalculatorInput, result: CalculatorResult) => {
    setRecords((prev) => {
      const next: HistoryRecord[] = [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          createdAt: Date.now(),
          input: { ...input },
          result: { ...result },
        },
        ...prev,
      ].slice(0, MAX_RECORDS);
      saveToStorage(HISTORY_KEY, next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    saveToStorage(HISTORY_KEY, []);
    setRecords([]);
  }, []);

  return { records, add, clear };
}
