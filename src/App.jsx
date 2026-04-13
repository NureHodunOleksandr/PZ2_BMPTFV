import { useEffect, useMemo, useState } from "react";
import AppHeader from "./components/AppHeader";
import ChatRoomList from "./components/ChatRoomList";
import ChatWindow from "./components/ChatWindow";
import CreateRoomForm from "./components/CreateRoomForm";
import JsonVisualizer from "./components/JsonVisualizer";
import QuoteWidget from "./components/QuoteWidget";

const STORAGE_KEYS = {
  rooms: "messaging-dashboard-rooms",
  messages: "messaging-dashboard-messages",
  selectedRoomId: "messaging-dashboard-selected-room-id",
};

function normalizeText(value) {
  return value.replace(/\s+/g, " ").trim();
}

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function getRandomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function getRoomLabel(name) {
  return `кімнати ${name}`;
}

function parseStoredItem(key) {
  const rawValue = window.localStorage.getItem(key);

  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue);
  } catch {
    return null;
  }
}

export default function App() {
  const [rooms, setRooms] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [chatLoading, setChatLoading] = useState(true);
  const [chatError, setChatError] = useState("");

  const [quotes, setQuotes] = useState([]);
  const [currentQuote, setCurrentQuote] = useState(null);
  const [quoteLoading, setQuoteLoading] = useState(true);
  const [quoteError, setQuoteError] = useState("");

  const [liveMessage, setLiveMessage] = useState(
    "Панель обміну повідомленнями завантажено."
  );

  useEffect(() => {
    let isMounted = true;

    const loadChatData = async () => {
      setChatLoading(true);
      setChatError("");

      try {
        const storedRooms = parseStoredItem(STORAGE_KEYS.rooms);
        const storedMessages = parseStoredItem(STORAGE_KEYS.messages);
        const storedSelectedRoomId =
          window.localStorage.getItem(STORAGE_KEYS.selectedRoomId) ?? "";

        let nextRooms = Array.isArray(storedRooms) ? storedRooms : null;
        let nextMessages = Array.isArray(storedMessages) ? storedMessages : null;

        if (!nextRooms?.length || !nextMessages?.length) {
          const [roomsResponse, messagesResponse] = await Promise.all([
            fetch("/data/rooms.json"),
            fetch("/data/messages.json"),
          ]);

          if (!roomsResponse.ok || !messagesResponse.ok) {
            throw new Error("Unable to load local chat data.");
          }

          nextRooms = await roomsResponse.json();
          nextMessages = await messagesResponse.json();
        }

        if (!Array.isArray(nextRooms) || !Array.isArray(nextMessages)) {
          throw new Error("Local chat data has an invalid JSON structure.");
        }

        const safeSelectedRoomId = nextRooms.some(
          (room) => room.id === storedSelectedRoomId
        )
          ? storedSelectedRoomId
          : nextRooms[0]?.id ?? "";

        if (isMounted) {
          setRooms(nextRooms);
          setMessages(nextMessages);
          setSelectedRoomId(safeSelectedRoomId);
        }
      } catch {
        if (isMounted) {
          setChatError(
            "Не вдалося завантажити дані чату. Перевірте локальні JSON-файли."
          );
        }
      } finally {
        if (isMounted) {
          setChatLoading(false);
        }
      }
    };

    loadChatData();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadQuotes = async () => {
      setQuoteLoading(true);
      setQuoteError("");

      try {
        const response = await fetch("/data/quotes.json");

        if (!response.ok) {
          throw new Error("Unable to load quote data.");
        }

        const data = await response.json();
        const nextQuotes = Array.isArray(data)
          ? data
          : Array.isArray(data.quotes)
            ? data.quotes
            : null;

        if (!nextQuotes) {
          throw new Error("Quotes JSON is not an array.");
        }

        if (isMounted) {
          setQuotes(nextQuotes);
          setCurrentQuote(nextQuotes.length > 0 ? getRandomItem(nextQuotes) : null);
        }
      } catch {
        if (isMounted) {
          setQuoteError(
            "Не вдалося завантажити цитати. Перевірте локальний JSON-файл."
          );
        }
      } finally {
        if (isMounted) {
          setQuoteLoading(false);
        }
      }
    };

    loadQuotes();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!chatLoading && !chatError) {
      window.localStorage.setItem(STORAGE_KEYS.rooms, JSON.stringify(rooms));
    }
  }, [rooms, chatLoading, chatError]);

  useEffect(() => {
    if (!chatLoading && !chatError) {
      window.localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(messages));
    }
  }, [messages, chatLoading, chatError]);

  useEffect(() => {
    if (!chatLoading && !chatError) {
      window.localStorage.setItem(STORAGE_KEYS.selectedRoomId, selectedRoomId);
    }
  }, [selectedRoomId, chatLoading, chatError]);

  useEffect(() => {
    if (!rooms.length) {
      return;
    }

    const roomExists = rooms.some((room) => room.id === selectedRoomId);

    if (!roomExists) {
      setSelectedRoomId(rooms[0].id);
    }
  }, [rooms, selectedRoomId]);

  const activeRoom = useMemo(
    () => rooms.find((room) => room.id === selectedRoomId) ?? null,
    [rooms, selectedRoomId]
  );

  const activeRoomMessages = useMemo(
    () =>
      messages
        .filter((message) => message.roomId === selectedRoomId)
        .sort(
          (firstMessage, secondMessage) =>
            new Date(firstMessage.timestamp) - new Date(secondMessage.timestamp)
        ),
    [messages, selectedRoomId]
  );

  const roomMessageCounts = useMemo(
    () =>
      messages.reduce((counts, message) => {
        counts[message.roomId] = (counts[message.roomId] ?? 0) + 1;
        return counts;
      }, {}),
    [messages]
  );

  const handleCreateRoom = (rawRoomName) => {
    const roomName = normalizeText(rawRoomName);

    if (!roomName) {
      return {
        success: false,
        message: "Введіть назву кімнати перед створенням.",
      };
    }

    const duplicateRoom = rooms.some(
      (room) => room.name.toLowerCase() === roomName.toLowerCase()
    );

    if (duplicateRoom) {
      return {
        success: false,
        message: "Кімната з такою назвою вже існує.",
      };
    }

    const newRoom = {
      id: createId("room"),
      name: roomName,
    };

    setRooms((previousRooms) => [...previousRooms, newRoom]);
    setSelectedRoomId(newRoom.id);
    setLiveMessage(`Кімнату ${roomName} створено та вибрано.`);

    return { success: true };
  };

  const handleSendMessage = ({ author, text }) => {
    if (!selectedRoomId) {
      return {
        success: false,
        message: "Оберіть кімнату перед надсиланням повідомлення.",
      };
    }

    const messageText = normalizeText(text);

    if (!messageText) {
      return {
        success: false,
        message: "Введіть повідомлення перед надсиланням.",
      };
    }

    const newMessage = {
      id: createId("msg"),
      roomId: selectedRoomId,
      author: normalizeText(author) || "Ви",
      text: messageText,
      timestamp: new Date().toISOString(),
    };

    setMessages((previousMessages) => [...previousMessages, newMessage]);
    setLiveMessage(
      `Повідомлення надіслано до ${activeRoom ? getRoomLabel(activeRoom.name) : "активної кімнати"}.`
    );

    return { success: true };
  };

  const handleRefreshQuote = () => {
    if (!quotes.length) {
      return;
    }

    setCurrentQuote((previousQuote) => {
      if (quotes.length === 1) {
        return quotes[0];
      }

      let nextQuote = getRandomItem(quotes);

      while (nextQuote.id === previousQuote?.id) {
        nextQuote = getRandomItem(quotes);
      }

      return nextQuote;
    });
    setLiveMessage("Тепер відображається нова випадкова цитата.");
  };

  const jsonSamples = [
    {
      label: "Завантажити JSON цитат",
      data: quotes,
      disabled: quoteLoading || !!quoteError || quotes.length === 0,
    },
    {
      label: "Завантажити JSON кімнат",
      data: rooms,
      disabled: chatLoading || !!chatError || rooms.length === 0,
    },
    {
      label: "Завантажити JSON повідомлень",
      data: messages,
      disabled: chatLoading || !!chatError || messages.length === 0,
    },
  ];

  return (
    <div className="app-shell">
      <AppHeader />

      <div className="dashboard-grid">
        <aside className="dashboard-sidebar" aria-label="Бічна панель кімнат чату">
          <div className="panel">
            <CreateRoomForm
              onCreateRoom={handleCreateRoom}
              disabled={chatLoading || !!chatError}
            />

            <ChatRoomList
              rooms={rooms}
              selectedRoomId={selectedRoomId}
              roomMessageCounts={roomMessageCounts}
              onSelect={setSelectedRoomId}
              loading={chatLoading}
              error={chatError}
            />
          </div>
        </aside>

        <main className="dashboard-main" id="main-content">
          <div className="panel panel--stretch">
            <ChatWindow
              activeRoom={activeRoom}
              messages={activeRoomMessages}
              onSendMessage={handleSendMessage}
              loading={chatLoading}
              error={chatError}
            />
          </div>
        </main>

        <aside className="dashboard-tools" aria-label="Інструменти цитат і JSON">
          <QuoteWidget
            quotes={quotes}
            currentQuote={currentQuote}
            loading={quoteLoading}
            error={quoteError}
            onRefresh={handleRefreshQuote}
          />

          <JsonVisualizer
            samples={jsonSamples}
            onStatus={setLiveMessage}
          />
        </aside>
      </div>

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>
    </div>
  );
}
