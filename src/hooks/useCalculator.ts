import { useCallback, useMemo, useState } from "react";
import {
  type CalculatorInput,
  type CalculatorResult,
  DEFAULT_INPUT,
  calculate,
} from "@/lib/calculator";

/**
 * 计算器状态 Hook
 * 管理输入字段并派生计算结果
 */
export function useCalculator() {
  const [input, setInput] = useState<CalculatorInput>(DEFAULT_INPUT);

  const result: CalculatorResult = useMemo(() => calculate(input), [input]);

  const update = useCallback(<K extends keyof CalculatorInput>(key: K, value: CalculatorInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  }, []);

  const reset = useCallback(() => {
    setInput(DEFAULT_INPUT);
  }, []);

  const setAll = useCallback((next: CalculatorInput) => {
    setInput(next);
  }, []);

  return { input, result, update, reset, setAll };
}
