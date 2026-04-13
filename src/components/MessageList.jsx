import MessageItem from "./MessageItem";

export default function MessageList({ messages, roomName, endRef }) {
  if (messages.length === 0) {
    return (
      <div className="empty-state empty-state--chat">
        <h3>Повідомлень ще немає</h3>
        <p>
          Кімната {roomName} готова до свого першого повідомлення. Скористайтеся формою нижче, щоб почати розмову.
        </p>
      </div>
    );
  }

  return (
    <div
      className="messages-log"
      role="log"
      aria-live="polite"
      aria-relevant="additions text"
      aria-label={`Повідомлення в кімнаті ${roomName}`}
    >
      <ul className="message-list">
        {messages.map((message) => (
          <MessageItem key={message.id} message={message} />
        ))}
      </ul>
      <div ref={endRef} aria-hidden="true" />
    </div>
  );
}
