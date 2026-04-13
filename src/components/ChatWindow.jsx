import { useEffect, useRef } from "react";
import MessageForm from "./MessageForm";
import MessageList from "./MessageList";

function getMessageCountLabel(count) {
  const remainderTen = count % 10;
  const remainderHundred = count % 100;

  if (remainderTen === 1 && remainderHundred !== 11) {
    return "повідомлення";
  }

  if (
    remainderTen >= 2 &&
    remainderTen <= 4 &&
    (remainderHundred < 12 || remainderHundred > 14)
  ) {
    return "повідомлення";
  }

  return "повідомлень";
}

export default function ChatWindow({
  activeRoom,
  messages,
  onSendMessage,
  loading,
  error,
}) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, activeRoom?.id]);

  if (loading) {
    return (
      <section className="chat-window" aria-labelledby="chat-heading">
        <div className="section-heading">
          <h2 id="chat-heading">Повідомлення</h2>
        </div>
        <p className="status-text" role="status">
          Завантаження повідомлень чату...
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="chat-window" aria-labelledby="chat-heading">
        <div className="section-heading">
          <h2 id="chat-heading">Повідомлення</h2>
        </div>
        <p className="error-text" role="alert">
          {error}
        </p>
      </section>
    );
  }

  if (!activeRoom) {
    return (
      <section className="chat-window" aria-labelledby="chat-heading">
        <div className="section-heading">
          <h2 id="chat-heading">Повідомлення</h2>
        </div>
        <div className="empty-state empty-state--chat">
          <h3>Активну кімнату не вибрано</h3>
          <p>Оберіть або створіть кімнату чату, щоб переглядати й надсилати повідомлення.</p>
        </div>
        <MessageForm activeRoomName="" onSendMessage={onSendMessage} disabled />
      </section>
    );
  }

  return (
    <section className="chat-window" aria-labelledby="chat-heading">
      <div className="chat-window__header">
        <div className="section-heading section-heading--tight">
          <h2 id="chat-heading">{activeRoom.name}</h2>
          <p>
            ID кімнати: <code>{activeRoom.id}</code>
          </p>
        </div>

        <div className="chat-window__summary" aria-label="Підсумок поточної кімнати">
          <span className="status-badge status-badge--muted">
            {messages.length} {getMessageCountLabel(messages.length)}
          </span>
          <span className="status-badge status-badge--muted">Оновлення наживо</span>
        </div>
      </div>

      <MessageList messages={messages} roomName={activeRoom.name} endRef={endRef} />

      <MessageForm
        activeRoomName={activeRoom.name}
        onSendMessage={onSendMessage}
        disabled={false}
      />
    </section>
  );
}
