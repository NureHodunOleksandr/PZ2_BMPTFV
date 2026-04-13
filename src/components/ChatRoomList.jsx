import ChatRoomItem from "./ChatRoomItem";

export default function ChatRoomList({
  rooms,
  selectedRoomId,
  roomMessageCounts,
  onSelect,
  loading,
  error,
}) {
  return (
    <section className="sidebar-section" aria-labelledby="rooms-heading">
      <div className="section-heading">
        <h2 id="rooms-heading">Кімнати чату</h2>
        <p>Оберіть кімнату, щоб читати повідомлення або почати нове спілкування.</p>
      </div>

      {loading ? (
        <p className="status-text" role="status">
          Завантаження кімнат чату...
        </p>
      ) : null}

      {error ? (
        <p className="error-text" role="alert">
          {error}
        </p>
      ) : null}

      {!loading && !error && rooms.length === 0 ? (
        <div className="empty-state">
          <p>Поки що немає доступних кімнат.</p>
        </div>
      ) : null}

      {!loading && !error && rooms.length > 0 ? (
        <nav aria-label="Кімнати чату">
          <ul className="room-list">
            {rooms.map((room) => (
              <ChatRoomItem
                key={room.id}
                room={room}
                isActive={room.id === selectedRoomId}
                messageCount={roomMessageCounts[room.id] ?? 0}
                onSelect={onSelect}
              />
            ))}
          </ul>
        </nav>
      ) : null}
    </section>
  );
}
