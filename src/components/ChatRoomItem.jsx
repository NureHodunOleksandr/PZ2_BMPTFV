export default function ChatRoomItem({
  room,
  isActive,
  messageCount,
  onSelect,
}) {
  const remainderTen = messageCount % 10;
  const remainderHundred = messageCount % 100;
  const messageLabel =
    remainderTen === 1 && remainderHundred !== 11
      ? "повідомлення"
      : remainderTen >= 2 && remainderTen <= 4 && (remainderHundred < 12 || remainderHundred > 14)
        ? "повідомлення"
        : "повідомлень";

  return (
    <li className="room-list__item">
      <button
        type="button"
        className={`room-button ${isActive ? "room-button--active" : ""}`}
        onClick={() => onSelect(room.id)}
        aria-current={isActive ? "true" : undefined}
        aria-pressed={isActive}
      >
        <span className="room-button__content">
          <span className="room-button__name">{room.name}</span>
          <span className="room-button__meta">
            <span>
              {messageCount} {messageLabel}
            </span>
            {isActive ? (
              <span className="status-badge" aria-label="Ця кімната чату активна">
                Активна
              </span>
            ) : null}
          </span>
        </span>
      </button>
    </li>
  );
}
