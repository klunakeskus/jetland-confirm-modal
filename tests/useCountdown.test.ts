import { renderHook, act } from "@testing-library/react";
import { useCountdown } from "../src/hooks/useCountdown";

// ---------------------------------------------------------------------------
// Тесты
// ---------------------------------------------------------------------------

describe("useCountdown", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("начальное состояние", () => {
    it("возвращает 0, пока отсчёт не активен", () => {
      const { result } = renderHook(() => useCountdown(5, false));
      expect(result.current).toBe(0);
    });

    it("устанавливает начальное значение при активации", () => {
      const { result } = renderHook(() => useCountdown(5, true));
      expect(result.current).toBe(5);
    });
  });

  describe("ход отсчёта", () => {
    it("уменьшает значение на 1 каждую секунду", () => {
      const { result } = renderHook(() => useCountdown(5, true));

      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(result.current).toBe(4);

      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(result.current).toBe(3);
    });

    it("доходит до 0 по истечении всего времени", () => {
      const { result } = renderHook(() => useCountdown(5, true));

      act(() => {
        vi.advanceTimersByTime(5000);
      });

      expect(result.current).toBe(0);
    });

    it("не опускается ниже 0", () => {
      const { result } = renderHook(() => useCountdown(3, true));

      act(() => {
        vi.advanceTimersByTime(10000);
      });

      expect(result.current).toBe(0);
    });
  });

  describe("управление активностью", () => {
    it("останавливает отсчёт при деактивации", () => {
      const { result, rerender } = renderHook(
        ({ isActive }) => useCountdown(5, isActive),
        { initialProps: { isActive: true } }
      );

      act(() => {
        vi.advanceTimersByTime(2000);
      });
      expect(result.current).toBe(3);

      rerender({ isActive: false });

      act(() => {
        vi.advanceTimersByTime(3000);
      });

      // значение должно остаться на 3, т.к. отсчёт остановлен
      expect(result.current).toBe(3);
    });

    it("сбрасывает и перезапускает отсчёт при повторной активации", () => {
      const { result, rerender } = renderHook(
        ({ isActive }) => useCountdown(5, isActive),
        { initialProps: { isActive: true } }
      );

      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(result.current).toBe(2);

      // деактивация
      rerender({ isActive: false });

      // повторная активация — счётчик должен сброситься
      rerender({ isActive: true });

      expect(result.current).toBe(5);
    });

    it("корректно считает время после сброса", () => {
      const { result, rerender } = renderHook(
        ({ isActive }) => useCountdown(5, isActive),
        { initialProps: { isActive: false } }
      );

      rerender({ isActive: true });
      expect(result.current).toBe(5);

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      expect(result.current).toBe(3);
    });
  });

  describe("граничные случаи", () => {
    it("работает с начальным значением 1", () => {
      const { result } = renderHook(() => useCountdown(1, true));
      expect(result.current).toBe(1);

      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(result.current).toBe(0);
    });

    it("работает с нулевым начальным значением без запуска интервала", () => {
      const { result } = renderHook(() => useCountdown(0, true));
      expect(result.current).toBe(0);

      act(() => {
        vi.advanceTimersByTime(5000);
      });

      expect(result.current).toBe(0);
    });
  });
});
