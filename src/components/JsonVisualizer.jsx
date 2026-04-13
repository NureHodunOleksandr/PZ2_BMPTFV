import { useId, useState } from "react";
import JsonNode from "./JsonNode";

export default function JsonVisualizer({ samples, onStatus }) {
  const [jsonInput, setJsonInput] = useState("");
  const [parsedJson, setParsedJson] = useState(null);
  const [error, setError] = useState("");
  const inputId = useId();
  const fileId = useId();
  const helperId = useId();
  const errorId = useId();
  const describedBy = error ? `${helperId} ${errorId}` : helperId;

  const parseJson = (rawText, successMessage) => {
    if (!rawText.trim()) {
      setParsedJson(null);
      setError("Вставте JSON-текст або завантажте JSON-файл перед візуалізацією.");
      onStatus?.("Поле JSON порожнє.");
      return false;
    }

    try {
      const parsed = JSON.parse(rawText);
      setParsedJson(parsed);
      setError("");
      onStatus?.(successMessage);
      return true;
    } catch {
      setParsedJson(null);
      setError("JSON має помилку. Перевірте дужки, коми та лапки.");
      onStatus?.("Не вдалося розібрати JSON.");
      return false;
    }
  };

  const handleVisualize = () => {
    parseJson(jsonInput, "JSON успішно розібрано та візуалізовано.");
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      const fileText = await file.text();
      setJsonInput(fileText);
      parseJson(fileText, `Файл ${file.name} завантажено та візуалізовано.`);
    } catch {
      setParsedJson(null);
      setError("Не вдалося прочитати вибраний файл.");
      onStatus?.("Не вдалося завантажити JSON-файл.");
    } finally {
      event.target.value = "";
    }
  };

  const handleLoadSample = (sample) => {
    const text = JSON.stringify(sample.data, null, 2);
    setJsonInput(text);
    setParsedJson(sample.data);
    setError("");
    onStatus?.(`${sample.label} завантажено у візуалізатор JSON.`);
  };

  return (
    <section
      className="panel utility-panel"
      aria-labelledby="json-visualizer-heading"
    >
      <div className="section-heading">
        <h2 id="json-visualizer-heading">Візуалізатор JSON</h2>
        <p>Вставте JSON, завантажте файл або перегляньте поточні дані застосунку.</p>
      </div>

      <div className="stack-form">
        <label className="field-label" htmlFor={inputId}>
          JSON-вміст
        </label>
        <textarea
          id={inputId}
          className={error ? "field field--error field--textarea" : "field field--textarea"}
          value={jsonInput}
          onChange={(event) => {
            setJsonInput(event.target.value);
            if (error) {
              setError("");
            }
          }}
          placeholder='Приклад: { "name": "Панель", "features": ["чат", "цитати"] }'
          aria-describedby={describedBy}
          aria-invalid={error ? "true" : "false"}
          rows={10}
        />
        <p className="helper-text" id={helperId}>
          Масиви простих об’єктів показуються як таблиці. Вкладені структури відображаються як рекурсивні картки та списки.
        </p>

        {error ? (
          <p className="error-text" id={errorId} role="alert">
            {error}
          </p>
        ) : null}

        <div className="button-row">
          <button
            type="button"
            className="button button--primary"
            onClick={handleVisualize}
          >
            Розібрати та візуалізувати
          </button>

          <div className="file-picker">
            <label className="button button--ghost" htmlFor={fileId}>
              Завантажити JSON-файл
            </label>
            <input
              id={fileId}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="sr-only"
            />
          </div>
        </div>
      </div>

      <div className="sample-actions" aria-label="Швидкі дії для JSON-даних застосунку">
        {samples.map((sample) => (
          <button
            key={sample.label}
            type="button"
            className="button button--secondary"
            onClick={() => handleLoadSample(sample)}
            disabled={sample.disabled}
          >
            {sample.label}
          </button>
        ))}
      </div>

      <div className="json-output" aria-live="polite">
        {parsedJson !== null ? (
          <JsonNode data={parsedJson} />
        ) : (
          <div className="empty-state">
            <p>Тут з’явиться розібраний JSON у структурованому візуальному вигляді.</p>
          </div>
        )}
      </div>
    </section>
  );
}
