import { useId, useState } from "react";

export default function MessageForm({ activeRoomName, onSendMessage, disabled }) {
  const [author, setAuthor] = useState("Ви");
  const [messageText, setMessageText] = useState("");
  const [error, setError] = useState("");
  const authorId = useId();
  const messageId = useId();
  const helperId = useId();
  const errorId = useId();
  const describedBy = error ? `${helperId} ${errorId}` : helperId;

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = onSendMessage({ author, text: messageText });

    if (!result.success) {
      setError(result.message);
      return;
    }

    setMessageText("");
    setError("");
  };

  return (
    <section className="message-form-section" aria-labelledby="message-form-heading">
      <div className="section-heading section-heading--tight">
        <h3 id="message-form-heading">Надіслати повідомлення</h3>
        <p>
          Повідомлення миттєво додаються до{" "}
          <strong>{activeRoomName || "вибраної кімнати"}</strong>.
        </p>
      </div>

      <form className="stack-form" onSubmit={handleSubmit} noValidate>
        <label className="field-label" htmlFor={authorId}>
          Ваше ім’я
        </label>
        <input
          id={authorId}
          name="author"
          type="text"
          className="field"
          value={author}
          onChange={(event) => setAuthor(event.target.value)}
          placeholder="Ви"
          disabled={disabled}
        />

        <label className="field-label" htmlFor={messageId}>
          Текст повідомлення
        </label>
        <textarea
          id={messageId}
          name="messageText"
          className={error ? "field field--error field--textarea" : "field field--textarea"}
          value={messageText}
          onChange={(event) => {
            setMessageText(event.target.value);
            if (error) {
              setError("");
            }
          }}
          placeholder={
            activeRoomName
              ? `Напишіть повідомлення для кімнати ${activeRoomName}`
              : "Оберіть кімнату, щоб почати вводити текст"
          }
          aria-describedby={describedBy}
          aria-invalid={error ? "true" : "false"}
          disabled={disabled}
          rows={4}
        />

        <p className="helper-text" id={helperId}>
          Порожні повідомлення або повідомлення лише з пробілів не дозволені.
        </p>

        {error ? (
          <p className="error-text" id={errorId} role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="button button--primary"
          disabled={disabled}
          aria-label={
            activeRoomName
              ? `Надіслати повідомлення до кімнати ${activeRoomName}`
              : "Надіслати повідомлення"
          }
        >
          Надіслати повідомлення
        </button>
      </form>
    </section>
  );
}
