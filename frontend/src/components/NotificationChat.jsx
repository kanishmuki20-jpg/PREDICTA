
import { useEffect, useState } from "react";
import socket from "../../socket";

function NotificationChat() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const handleMessage = (data) => {
      setMessages((prev) => [...prev, data]);
    };

    socket.on("chat_message", handleMessage);

    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      socket.off("chat_message", handleMessage);
    };
  }, []);

  const sendMessage = (e) => {
    e.preventDefault();

    if (!message.trim()) return;

    socket.emit("chat_message", {
      message: message.trim()
    });

    setMessage("");
  };

  return (
    <div className="bg-white p-5 rounded-lg shadow mt-6">
      <h2 className="text-xl font-bold mb-4">
        Notification Chat
      </h2>

      <div className="h-48 overflow-y-auto border p-3 rounded mb-4">
        {messages.length === 0 ? (
          <p className="text-gray-500">No messages yet</p>
        ) : (
          messages.map((item, index) => (
            <div key={index} className="mb-3 border-b pb-2">
              <p>{item.message}</p>
              <p className="text-xs text-gray-400">
                {new Date(item.createdAt).toLocaleString()}
              </p>
            </div>
          ))
        )}
      </div>

      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 border rounded px-3 py-2"
        />

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Send
        </button>
      </form>
    </div>
  );
}

export default NotificationChat;
