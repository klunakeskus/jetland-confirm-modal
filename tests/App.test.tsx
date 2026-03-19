import { render, screen, fireEvent, act } from "@testing-library/react";
import App from "../src/App";

// ---------------------------------------------------------------------------
// Тесты
// ---------------------------------------------------------------------------

describe("App", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("alert", vi.fn());
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe("начальное состояние", () => {
    it("отображает кнопку «Выполнить действие»", () => {
      render(<App />);
      expect(
        screen.getByRole("button", { name: "Выполнить действие" })
      ).toBeInTheDocument();
    });

    it("модальное окно скрыто при запуске", () => {
      render(<App />);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("бейдж подтверждения скрыт при запуске", () => {
      render(<App />);
      expect(
        screen.queryByText(/Соглашение подтверждено/)
      ).not.toBeInTheDocument();
    });
  });

  describe("открытие модального окна", () => {
    it("клик на «Выполнить действие» открывает модальное окно", () => {
      render(<App />);

      fireEvent.click(screen.getByRole("button", { name: "Выполнить действие" }));

      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("кнопка «Подтвердить» заблокирована при открытии", () => {
      render(<App />);

      act(() => {
        fireEvent.click(screen.getByRole("button", { name: "Выполнить действие" }));
      });

      expect(screen.getByText(/Подтвердить \(5\)/)).toBeDisabled();
    });
  });

  describe("закрытие без подтверждения", () => {
    it("«Отмена» закрывает модальное окно", () => {
      render(<App />);

      fireEvent.click(screen.getByRole("button", { name: "Выполнить действие" }));
      fireEvent.click(screen.getByText("Отмена"));

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("повторное открытие после отмены сбрасывает счётчик на 5", () => {
      render(<App />);

      // первое открытие — ждём 3 сек
      fireEvent.click(screen.getByRole("button", { name: "Выполнить действие" }));
      act(() => vi.advanceTimersByTime(3000));
      expect(screen.getByText("Подтвердить (2)")).toBeInTheDocument();

      // закрываем
      fireEvent.click(screen.getByText("Отмена"));

      // второе открытие — счётчик должен начаться с 5
      fireEvent.click(screen.getByRole("button", { name: "Выполнить действие" }));
      expect(screen.getByText("Подтвердить (5)")).toBeInTheDocument();
    });

    it("после отмены действие не выполняется", () => {
      render(<App />);

      fireEvent.click(screen.getByRole("button", { name: "Выполнить действие" }));
      fireEvent.click(screen.getByText("Отмена"));

      expect(window.alert).not.toHaveBeenCalled();
    });
  });

  describe("подтверждение", () => {
    /** Открывает модал, ждёт 5 сек и нажимает «Подтвердить» */
    function confirmAction(): void {
      fireEvent.click(screen.getByRole("button", { name: "Выполнить действие" }));
      act(() => vi.advanceTimersByTime(5000));
      fireEvent.click(screen.getByText("Подтвердить"));
    }

    it("после подтверждения модальное окно закрывается", () => {
      render(<App />);
      confirmAction();

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("после подтверждения выводится сообщение «Действие выполнено»", () => {
      render(<App />);
      confirmAction();

      expect(window.alert).toHaveBeenCalledWith("Действие выполнено");
    });

    it("после подтверждения отображается бейдж", () => {
      render(<App />);
      confirmAction();

      expect(
        screen.getByText(/Соглашение подтверждено/)
      ).toBeInTheDocument();
    });
  });

  describe("поведение после подтверждения", () => {
    beforeEach(() => {
      // подтверждаем соглашение перед каждым тестом этой группы
    });

    it("повторный клик на «Выполнить действие» не открывает диалог", () => {
      render(<App />);

      // первое подтверждение
      fireEvent.click(screen.getByRole("button", { name: "Выполнить действие" }));
      act(() => vi.advanceTimersByTime(5000));
      fireEvent.click(screen.getByText("Подтвердить"));

      // второй клик
      fireEvent.click(screen.getByRole("button", { name: "Выполнить действие" }));

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("повторный клик сразу выводит «Действие выполнено»", () => {
      render(<App />);

      // первое подтверждение
      fireEvent.click(screen.getByRole("button", { name: "Выполнить действие" }));
      act(() => vi.advanceTimersByTime(5000));
      fireEvent.click(screen.getByText("Подтвердить"));

      const alertMock = vi.mocked(window.alert);
      alertMock.mockClear();

      // второй клик
      fireEvent.click(screen.getByRole("button", { name: "Выполнить действие" }));

      expect(window.alert).toHaveBeenCalledWith("Действие выполнено");
      expect(window.alert).toHaveBeenCalledOnce();
    });
  });
});
