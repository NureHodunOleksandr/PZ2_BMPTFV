export default function QuoteWidget({
  quotes,
  currentQuote,
  loading,
  error,
  onRefresh,
}) {
  return (
    <section
      className="panel utility-panel quote-widget"
      aria-labelledby="quote-widget-heading"
    >
      <div className="section-heading">
        <h2 id="quote-widget-heading">Випадкова цитата дня</h2>
        <p>
          Завантажується з локального JSON-файлу за допомогою <code>fetch()</code>.
        </p>
      </div>

      {loading ? (
        <p className="status-text" role="status">
          Завантаження цитат...
        </p>
      ) : null}

      {error ? (
        <p className="error-text" role="alert">
          {error}
        </p>
      ) : null}

      {!loading && !error && quotes.length === 0 ? (
        <div className="empty-state">
          <p>Список цитат порожній, тому поки що немає чого показувати випадковим чином.</p>
        </div>
      ) : null}

      {!loading && !error && currentQuote ? (
        <div className="quote-card" aria-live="polite" aria-atomic="true">
          <blockquote className="quote-card__text">"{currentQuote.text}"</blockquote>
          <p className="quote-card__author">
            {currentQuote.author ? `- ${currentQuote.author}` : "- Невідомий автор"}
          </p>
          <button
            type="button"
            className="button button--secondary"
            onClick={onRefresh}
          >
            Показати іншу цитату
          </button>
        </div>
      ) : null}
    </section>
  );
}
