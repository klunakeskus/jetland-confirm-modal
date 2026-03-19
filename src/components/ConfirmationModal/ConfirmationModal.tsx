import { useCallback, useEffect } from "react";
import { useCountdown } from "../../hooks/useCountdown";
import styles from "./ConfirmationModal.module.css";

/** Продолжительность начальной блокировки кнопки подтверждения в секундах */
const CONFIRM_DELAY_SECONDS = 5;

export interface ConfirmationModalProps {
  /** Признак видимости модального окна */
  isOpen: boolean;
  /** Вызывается при нажатии на кнопку «Подтвердить» */
  onConfirm: () => void;
  /** Вызывается при закрытии окна без подтверждения */
  onCancel: () => void;
}

/**
 * Модальное окно подтверждения согласия с правилами.
 *
 * Кнопка «Подтвердить» блокируется на `CONFIRM_DELAY_SECONDS` секунд
 * при каждом открытии окна. Счётчик обнуляется при повторном открытии.
 * Окно закрывается по нажатию клавиши Escape или клику по оверлею.
 */
export function ConfirmationModal({
  isOpen,
  onConfirm,
  onCancel,
}: ConfirmationModalProps): JSX.Element | null {
  const remaining = useCountdown(CONFIRM_DELAY_SECONDS, isOpen);
  const isConfirmDisabled = remaining > 0;

  const handleOverlayClick = useCallback((): void => {
    onCancel();
  }, [onCancel]);

  const handleDialogClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>): void => {
      e.stopPropagation();
    },
    []
  );

  // Закрытие по нажатию клавиши Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape") {
        onCancel();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const confirmLabel = isConfirmDisabled
    ? `Подтвердить (${remaining})`
    : "Подтвердить";

  return (
    <div
      className={styles.overlay}
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className={styles.dialog} onClick={handleDialogClick}>
        <div className={styles.header}>
          <h2 id="modal-title" className={styles.title}>
            Согласие с правилами
          </h2>
          <button
            className={styles.closeButton}
            onClick={onCancel}
            aria-label="Закрыть"
            type="button"
          >
            ✕
          </button>
        </div>

        <div className={styles.body}>
          <p className={styles.text}>
            Для данной функции применяются особые условия и правила пользования,
            их необходимо подтвердить, нажав на кнопку Подтвердить
          </p>
        </div>

        <div className={styles.footer}>
          <button
            className={styles.cancelButton}
            onClick={onCancel}
            type="button"
          >
            Отмена
          </button>
          <button
            className={styles.confirmButton}
            onClick={onConfirm}
            disabled={isConfirmDisabled}
            type="button"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
