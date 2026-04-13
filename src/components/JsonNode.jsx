function isPrimitive(value) {
  return value === null || ["string", "number", "boolean"].includes(typeof value);
}

function isFlatObject(value) {
  return (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.values(value).every(isPrimitive)
  );
}

function canRenderTable(value) {
  return Array.isArray(value) && value.length > 0 && value.every(isFlatObject);
}

function getTypeLabel(value) {
  if (Array.isArray(value)) {
    return "Масив";
  }

  if (value === null) {
    return "Null";
  }

  if (typeof value === "object") {
    return "Об’єкт";
  }

  if (typeof value === "string") {
    return "Рядок";
  }

  if (typeof value === "number") {
    return "Число";
  }

  if (typeof value === "boolean") {
    return "Булеве";
  }

  return "Значення";
}

function PrimitiveValue({ value }) {
  if (typeof value === "string") {
    return <span className="json-primitive json-primitive--string">"{value}"</span>;
  }

  if (typeof value === "number") {
    return <span className="json-primitive json-primitive--number">{value}</span>;
  }

  if (typeof value === "boolean") {
    return (
      <span className="json-primitive json-primitive--boolean">
        {value ? "true" : "false"}
      </span>
    );
  }

  return <span className="json-primitive json-primitive--null">null</span>;
}

export default function JsonNode({ data, label = "Корінь" }) {
  if (canRenderTable(data)) {
    const columns = Array.from(
      new Set(data.flatMap((item) => Object.keys(item)))
    );

    return (
      <div className="json-node">
        <div className="json-node__header">
          <span className="json-node__label">{label}</span>
          <span className="json-node__type">Табличний вигляд</span>
        </div>

        <div className="json-table-wrapper">
          <table className="json-table">
            <caption>{label}</caption>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, index) => (
                <tr key={`${label}-${index}`}>
                  {columns.map((column) => (
                    <td key={`${label}-${index}-${column}`}>
                      {column in row ? <PrimitiveValue value={row[column]} /> : "-"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (Array.isArray(data)) {
    return (
      <div className="json-node">
        <div className="json-node__header">
          <span className="json-node__label">{label}</span>
          <span className="json-node__type">Масив ({data.length})</span>
        </div>

        {data.length === 0 ? (
          <p className="json-empty">Порожній масив</p>
        ) : (
          <ol className="json-list">
            {data.map((item, index) => (
              <li className="json-list__item" key={`${label}-${index}`}>
                {isPrimitive(item) ? (
                  <PrimitiveValue value={item} />
                ) : (
                  <JsonNode data={item} label={`Елемент ${index + 1}`} />
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    );
  }

  if (data && typeof data === "object") {
    const entries = Object.entries(data);

    return (
      <div className="json-node">
        <div className="json-node__header">
          <span className="json-node__label">{label}</span>
          <span className="json-node__type">Об’єкт ({entries.length})</span>
        </div>

        {entries.length === 0 ? (
          <p className="json-empty">Порожній об’єкт</p>
        ) : (
          <div className="json-card-grid">
            {entries.map(([key, value]) => (
              <section className="json-card" key={key} aria-label={`Ключ ${key}`}>
                <div className="json-card__meta">
                  <span className="json-card__key">{key}</span>
                  <span className="json-card__type">{getTypeLabel(value)}</span>
                </div>
                <div className="json-card__value">
                  {isPrimitive(value) ? (
                    <PrimitiveValue value={value} />
                  ) : (
                    <JsonNode data={value} label={key} />
                  )}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="json-node">
      <div className="json-node__header">
        <span className="json-node__label">{label}</span>
        <span className="json-node__type">{getTypeLabel(data)}</span>
      </div>
      <PrimitiveValue value={data} />
    </div>
  );
}
