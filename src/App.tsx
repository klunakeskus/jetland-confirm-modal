import { useState, useCallback } from "react";
import { ConfirmationModal } from "./components/ConfirmationModal";
import styles from "./App.module.css";

/**
 * Главный компонент приложения.
 *
 * Управляет состоянием модального окна и флагом подтверждения соглашения.
 * Если пользователь уже подтвердил соглашение, повторное нажатие кнопки
 * «Выполнить действие» немедленно выполняет действие без показа диалога.
 */
function App(): JSX.Element {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const handleActionClick = useCallback((): void => {
    if (isConfirmed) {
      alert("Действие выполнено");
      return;
    }
    setIsModalOpen(true);
  }, [isConfirmed]);

  const handleConfirm = useCallback((): void => {
    setIsConfirmed(true);
    setIsModalOpen(false);
    alert("Действие выполнено");
  }, []);

  const handleCancel = useCallback((): void => {
    setIsModalOpen(false);
  }, []);

  return (
    <main className={styles.main}>
      <div className={styles.card}>
        <h1 className={styles.heading}>Демонстрация компонента</h1>
        <p className={styles.description}>
          Нажмите кнопку ниже, чтобы открыть модальное окно с подтверждением
          согласия с правилами использования функционала платформы.
        </p>
        <button className={styles.actionButton} onClick={handleActionClick}>
          Выполнить действие
        </button>
        {isConfirmed && (
          <p className={styles.confirmedBadge}>✓ Соглашение подтверждено</p>
        )}
      </div>

      <ConfirmationModal
        isOpen={isModalOpen}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </main>
  );
}

export default App;
