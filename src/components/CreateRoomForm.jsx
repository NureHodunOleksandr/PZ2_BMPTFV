import { useId, useState } from "react";

export default function CreateRoomForm({ onCreateRoom, disabled }) {
  const [roomName, setRoomName] = useState("");
  const [error, setError] = useState("");
  const inputId = useId();
  const helperId = useId();
  const errorId = useId();
  const describedBy = error ? `${helperId} ${errorId}` : helperId;

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = onCreateRoom(roomName);

    if (!result.success) {
      setError(result.message);
      return;
    }

    setRoomName("");
    setError("");
  };

  return (
    <section className="sidebar-section" aria-labelledby="create-room-heading">
      <div className="section-heading">
        <h2 id="create-room-heading">Створити кімнату</h2>
        <p>Додайте нову кімнату чату, щоб зручно впорядковувати обговорення.</p>
      </div>

      <form className="stack-form" onSubmit={handleSubmit} noValidate>
        <label className="field-label" htmlFor={inputId}>
          Назва кімнати
        </label>
        <input
          id={inputId}
          name="roomName"
          type="text"
          className={error ? "field field--error" : "field"}
          value={roomName}
          onChange={(event) => {
            setRoomName(event.target.value);
            if (error) {
              setError("");
            }
          }}
          placeholder="Наприклад: Команда фронтенду"
          aria-describedby={describedBy}
          aria-invalid={error ? "true" : "false"}
          disabled={disabled}
          maxLength={40}
        />
        <p className="helper-text" id={helperId}>
          Використовуйте коротку унікальну назву. Повторювані назви кімнат блокуються.
        </p>

        {error ? (
          <p className="error-text" id={errorId} role="alert">
            {error}
          </p>
        ) : null}

        <button type="submit" className="button button--primary" disabled={disabled}>
          Створити кімнату
        </button>
      </form>
    </section>
  );
}
