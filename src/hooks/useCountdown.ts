import { useState, useEffect } from "react";

/** Продолжительность одного шага отсчёта в миллисекундах */
const TICK_MS = 1000;

/**
 * Хук обратного отсчёта.
 *
 * Запускает счётчик от `seconds` до `0` с шагом 1 в секунду.
 * Сбрасывается и запускается заново каждый раз, когда `isActive` становится `true`.
 * При `isActive === false` счётчик останавливается.
 *
 * @param seconds  — начальное значение отсчёта в секундах
 * @param isActive — признак активности отсчёта
 * @returns текущее значение счётчика; `0` означает, что отсчёт завершён
 */
export function useCountdown(seconds: number, isActive: boolean): number {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (!isActive) {
      return;
    }

    setRemaining(seconds);

    const intervalId = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalId);
          return 0;
        }
        return prev - 1;
      });
    }, TICK_MS);

    return () => clearInterval(intervalId);
  }, [isActive, seconds]);

  return remaining;
}
