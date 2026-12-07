
import { useState, useEffect, useRef } from "react";
import api from "../api";

function AIChat() {
    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    const handleSend = async () => {
        if (!question.trim() || loading) return;

        const text = question.trim();

        setMessages(prev => [
            ...prev,
            { role: "user", text }
        ]);

        setQuestion("");
        setLoading(true);

        try {
            const response = await api.post("/ai/ask", {
                question: text
            });

            setMessages(prev => [
                ...prev,
                { role: "ai", text: response.data.answer }
            ]);

        } catch (error) {
            const message =
                error.response?.status === 401
                    ? "Please login first."
                    : error.response?.data?.message ||
                      "Unable to connect. Please try again.";

            setMessages(prev => [
                ...prev,
                { role: "ai", text: message }
            ]);

        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <main className="flex-1 min-w-0 bg-gray-100 p-4 md:p-6">
            <div className="max-w-4xl mx-auto bg-white rounded-xl shadow p-5">

                <div className="flex justify-between items-center mb-5">
                    <div>
                        <h1 className="text-2xl font-bold">
                            Predicta AI Chat
                        </h1>
                        <p className="text-gray-500 text-sm">
                            Your Business AI Assistant
                        </p>
                    </div>

                    <button
                        onClick={() => setMessages([])}
                        className="bg-gray-200 px-4 py-2 rounded"
                    >
                        New Chat
                    </button>
                </div>

                <div className="h-[55vh] overflow-y-auto border rounded-lg p-4 space-y-4">

                    {messages.length === 0 && (
                        <p className="text-center text-gray-400 mt-20">
                            Hello! Ask me anything about your business.
                        </p>
                    )}

                    {messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`flex ${
                                msg.role === "user"
                                    ? "justify-end"
                                    : "justify-start"
                            }`}
                        >
                            <div
                                className={`max-w-[85%] p-3 rounded-lg whitespace-pre-wrap break-words ${
                                    msg.role === "user"
                                        ? "bg-blue-600 text-white"
                                        : "bg-gray-200 text-gray-800"
                                }`}
                            >
                                {msg.text}
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <p className="text-gray-500">
                            AI is typing...
                        </p>
                    )}

                    <div ref={bottomRef} />
                </div>

                <div className="flex gap-2 mt-4">
                    <textarea
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask your business question..."
                        rows={2}
                        className="flex-1 border rounded-lg p-3 resize-none"
                    />

                    <button
                        onClick={handleSend}
                        disabled={loading || !question.trim()}
                        className="bg-blue-600 text-white px-5 rounded-lg disabled:bg-gray-400"
                    >
                        Send
                    </button>
                </div>

                <p className="text-xs text-gray-400 mt-2">
                    Enter to send · Shift + Enter for a new line
                </p>

            </div>
        </main>
    );
}

export default AIChat;
