const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
});

const fullFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function MessageItem({ message }) {
  const sentAt = new Date(message.timestamp);

  return (
    <li className="message-item">
      <article className="message-card">
        <div className="message-card__header">
          <div>
            <p className="message-card__author">{message.author}</p>
            <p className="message-card__id">ID: {message.id}</p>
          </div>

          <time
            className="message-card__time"
            dateTime={message.timestamp}
            title={fullFormatter.format(sentAt)}
          >
            {timeFormatter.format(sentAt)}
          </time>
        </div>

        <p className="message-card__text">{message.text}</p>
      </article>
    </li>
  );
}
