export default function AppHeader() {
  return (
    <header className="app-header panel">
      <a className="skip-link" href="#main-content">
        Перейти до основного вмісту
      </a>

      <div className="app-header__content">
        <div>
          <p className="eyebrow">Університетська практична робота</p>
          <h1>Панель обміну повідомленнями</h1>
          <p className="app-header__subtitle">
            Один доступний React-застосунок, який поєднує кімнати чату,
            випадкові цитати та наочний перегляд JSON.
          </p>
        </div>

        <div className="app-header__meta" aria-label="Ключові можливості застосунку">
          <span className="meta-pill">Кімнати чату</span>
          <span className="meta-pill">Завантаження цитат</span>
          <span className="meta-pill">Візуалізатор JSON</span>
        </div>
      </div>
    </header>
  );
}
