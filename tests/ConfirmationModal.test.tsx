import { render, screen, fireEvent, act } from "@testing-library/react";
import { ConfirmationModal } from "../src/components/ConfirmationModal";

// ---------------------------------------------------------------------------
// Вспомогательные функции
// ---------------------------------------------------------------------------

/** Создаёт стандартный набор пропсов для рендеринга компонента */
function makeProps(overrides: Partial<React.ComponentProps<typeof ConfirmationModal>> = {}): React.ComponentProps<typeof ConfirmationModal> {
  return {
    isOpen: true,
    onConfirm: vi.fn(),
    onCancel: vi.fn(),
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Тесты
// ---------------------------------------------------------------------------

describe("ConfirmationModal", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("рендеринг", () => {
    it("отображается при isOpen = true", () => {
      render(<ConfirmationModal {...makeProps()} />);
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("не отображается при isOpen = false", () => {
      render(<ConfirmationModal {...makeProps({ isOpen: false })} />);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("отображает заголовок «Согласие с правилами»", () => {
      render(<ConfirmationModal {...makeProps()} />);
      expect(screen.getByText("Согласие с правилами")).toBeInTheDocument();
    });

    it("отображает текст основной части окна", () => {
      render(<ConfirmationModal {...makeProps()} />);
      expect(
        screen.getByText(/особые условия и правила пользования/i)
      ).toBeInTheDocument();
    });

    it("отображает кнопку «Отмена»", () => {
      render(<ConfirmationModal {...makeProps()} />);
      expect(screen.getByText("Отмена")).toBeInTheDocument();
    });

    it("отображает кнопку закрытия с aria-label", () => {
      render(<ConfirmationModal {...makeProps()} />);
      expect(screen.getByRole("button", { name: "Закрыть" })).toBeInTheDocument();
    });
  });

  describe("счётчик и блокировка кнопки", () => {
    it("кнопка «Подтвердить» заблокирована при открытии", () => {
      render(<ConfirmationModal {...makeProps()} />);
      expect(screen.getByText(/Подтвердить \(5\)/)).toBeDisabled();
    });

    it("текст кнопки отображает обратный отсчёт", () => {
      render(<ConfirmationModal {...makeProps()} />);

      expect(screen.getByText("Подтвердить (5)")).toBeInTheDocument();

      act(() => vi.advanceTimersByTime(1000));
      expect(screen.getByText("Подтвердить (4)")).toBeInTheDocument();

      act(() => vi.advanceTimersByTime(1000));
      expect(screen.getByText("Подтвердить (3)")).toBeInTheDocument();
    });

    it("кнопка разблокируется после 5 секунд", () => {
      render(<ConfirmationModal {...makeProps()} />);

      act(() => vi.advanceTimersByTime(5000));

      const confirmButton = screen.getByText("Подтвердить");
      expect(confirmButton).not.toBeDisabled();
    });

    it("текст кнопки без счётчика после завершения отсчёта", () => {
      render(<ConfirmationModal {...makeProps()} />);

      act(() => vi.advanceTimersByTime(5000));

      expect(screen.getByText("Подтвердить")).toBeInTheDocument();
      expect(screen.queryByText(/Подтвердить \(\d+\)/)).not.toBeInTheDocument();
    });
  });

  describe("взаимодействия", () => {
    it("нажатие кнопки «Отмена» вызывает onCancel", () => {
      const onCancel = vi.fn();
      render(<ConfirmationModal {...makeProps({ onCancel })} />);

      fireEvent.click(screen.getByText("Отмена"));

      expect(onCancel).toHaveBeenCalledOnce();
    });

    it("нажатие кнопки «Закрыть» вызывает onCancel", () => {
      const onCancel = vi.fn();
      render(<ConfirmationModal {...makeProps({ onCancel })} />);

      fireEvent.click(screen.getByRole("button", { name: "Закрыть" }));

      expect(onCancel).toHaveBeenCalledOnce();
    });

    it("клик по оверлею вызывает onCancel", () => {
      const onCancel = vi.fn();
      render(<ConfirmationModal {...makeProps({ onCancel })} />);

      fireEvent.click(screen.getByRole("dialog"));

      expect(onCancel).toHaveBeenCalledOnce();
    });

    it("клик внутри диалога не вызывает onCancel", () => {
      const onCancel = vi.fn();
      render(<ConfirmationModal {...makeProps({ onCancel })} />);

      fireEvent.click(screen.getByText("Согласие с правилами"));

      expect(onCancel).not.toHaveBeenCalled();
    });

    it("нажатие Escape вызывает onCancel", () => {
      const onCancel = vi.fn();
      render(<ConfirmationModal {...makeProps({ onCancel })} />);

      fireEvent.keyDown(document, { key: "Escape" });

      expect(onCancel).toHaveBeenCalledOnce();
    });

    it("нажатие Escape при закрытом окне не вызывает onCancel", () => {
      const onCancel = vi.fn();
      render(<ConfirmationModal {...makeProps({ isOpen: false, onCancel })} />);

      fireEvent.keyDown(document, { key: "Escape" });

      expect(onCancel).not.toHaveBeenCalled();
    });

    it("кнопка «Подтвердить» не вызывает onConfirm пока заблокирована", () => {
      const onConfirm = vi.fn();
      render(<ConfirmationModal {...makeProps({ onConfirm })} />);

      const button = screen.getByText(/Подтвердить \(5\)/);
      fireEvent.click(button);

      expect(onConfirm).not.toHaveBeenCalled();
    });

    it("кнопка «Подтвердить» вызывает onConfirm после завершения отсчёта", () => {
      const onConfirm = vi.fn();
      render(<ConfirmationModal {...makeProps({ onConfirm })} />);

      act(() => vi.advanceTimersByTime(5000));

      fireEvent.click(screen.getByText("Подтвердить"));

      expect(onConfirm).toHaveBeenCalledOnce();
    });
  });

  describe("доступность", () => {
    it("диалог имеет role=\"dialog\" и aria-modal", () => {
      render(<ConfirmationModal {...makeProps()} />);
      const dialog = screen.getByRole("dialog");

      expect(dialog).toHaveAttribute("aria-modal", "true");
    });

    it("диалог связан с заголовком через aria-labelledby", () => {
      render(<ConfirmationModal {...makeProps()} />);
      const dialog = screen.getByRole("dialog");
      const titleId = dialog.getAttribute("aria-labelledby");

      expect(titleId).toBeTruthy();
      expect(document.getElementById(titleId!)).toHaveTextContent(
        "Согласие с правилами"
      );
    });
  });
});
