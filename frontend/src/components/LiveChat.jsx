
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Send, MessageCircle } from "lucide-react";
import { io } from "socket.io-client";
import API from "../services/api";

function LiveChat() {
    const { id } = useParams();

    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const response = await API.get(`/matches/${id}/chat`);
                setMessages(response.data.messages || []);
            } catch (err) {
                setError("Unable to load chat messages.");
            }
        };

        fetchMessages();

        const socket = io("http://localhost:5000", {
            path: "/ws",
            query: {
                matchId: id,
                since: "0"
            }
        });

        socket.on("chat", (data) => {
            if (data.chat) {
                setMessages((previous) => {
                    const exists = previous.some(
                        (message) => message._id === data.chat._id
                    );

                    if (exists) return previous;

                    return [...previous, data.chat].slice(-100);
                });
            }
        });

        return () => {
            socket.disconnect();
        };
    }, [id]);

    
const sendMessage = async (e) => {
    e.preventDefault();

    if (!text.trim()) return;

    if (!localStorage.getItem("token")) {
        setError("Please login to send messages.");

        setTimeout(() => {
            setError("");
        }, 5000);

        return;
    }

    setLoading(true);
    setError("");

    try {
        await API.post(`/matches/${id}/chat`, {
            text: text.trim()
        });

        setText("");
    } catch (err) {
        setError(
            err.response?.data?.message ||
            "Unable to send message."
        );

        setTimeout(() => {
            setError("");
        }, 5000);
    } finally {
        setLoading(false);
    }
};


    return (
        <section className="live-chat-section">
            <div className="chat-heading">
                <MessageCircle size={23} />
                <div>
                    <h2>Live Fan Chat</h2>
                    <p>Chat with other cricket fans</p>
                </div>
            </div>

            <div className="chat-messages">
                {messages.length === 0 ? (
                    <p className="empty-chat">
                        No messages yet. Start the conversation!
                    </p>
                ) : (
                    messages.map((message) => (
                        <div className="chat-message" key={message._id}>
                            <strong>{message.name}</strong>
                            <p>{message.text}</p>
                        </div>
                    ))
                )}
            </div>

            {error && <p className="chat-error">{error}</p>}

            <form className="chat-input-form" onSubmit={sendMessage}>
                <input
                    type="text"
                    placeholder="Write a message..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    maxLength={500}
                />

                <button type="submit" disabled={loading || !text.trim()}>
                    <Send size={18} />
                    {loading ? "Sending..." : "Send"}
                </button>
            </form>
        </section>
    );
}

export default LiveChat;
