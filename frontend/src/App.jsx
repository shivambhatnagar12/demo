
import React, { useState, useRef, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:8000/api/chat";

const suggestions = [
  {
    icon: "📅",
    title: "Leave Management",
    question: "Explain the employee leave policy."
  },
  {
    icon: "💰",
    title: "Payroll",
    question: "How does the payroll process work?"
  },
  {
    icon: "⏰",
    title: "Attendance",
    question: "What is the employee attendance policy?"
  },
  {
    icon: "🤝",
    title: "Employee Benefits",
    question: "What benefits are available to employees?"
  }
];

function App() {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const query = text.trim();

    if (!query || loading) return;

    const userMessage = {
      role: "user",
      content: query
    };

    setMessages((prev) => [...prev, userMessage]);
    setQuestion("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          question: query
        })
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      const botMessage = {
        role: "assistant",
        content:
          data.answer ||
          data.response ||
          "Sorry, I could not find an answer.",
        sources: data.sources || []
      };

      setMessages((prev) => [...prev, botMessage]);

    } catch (err) {
      setError(
        "Unable to connect to Employee Service. Please check your backend server and try again."
      );
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(question);
  };

  const clearChat = () => {
    setMessages([]);
    setError("");
    setQuestion("");
  };

  return (
    <div className="app-container">

      {/* HEADER */}
      <header className="header">
        <div className="brand">
          <div className="brand-icon">👥</div>
          <div>
            <h1>Employee Service</h1>
            <p>Your workplace assistant</p>
          </div>
        </div>

        <div className="header-right">
          <span className="online-dot"></span>
          <span>Online</span>

          <button
            className="clear-button"
            onClick={clearChat}
            title="Clear conversation"
          >
            ↻ New Chat
          </button>
        </div>
      </header>

      {/* MAIN CHAT AREA */}
      <main className="chat-main">

        <section className="chat-content">

          {messages.length === 0 ? (

            /* WELCOME SCREEN */
            <div className="welcome-screen">

              <div className="welcome-icon">🤖</div>

              <h2>Hello! How can I help you?</h2>

              <p className="welcome-description">
                Welcome to Employee Service.
                Ask me anything about company policies,
                HR guidelines, payroll, attendance,
                leave management and employee benefits.
              </p>

              <div className="suggestion-grid">
                {/* {suggestions.map((item, index) => (
                  <button
                    className="suggestion-card"
                    key={index}
                    onClick={() => sendMessage(item.question)}
                  >
                    <span className="suggestion-icon">
                      {item.icon}
                    </span>

                    <div>
                      <h3>{item.title}</h3>
                      <p>Click to ask a question</p>
                    </div>

                    <span className="card-arrow">→</span>
                  </button>
                ))} */}
              </div>

              <div className="welcome-note">
                ✨ Powered by AI and company knowledge documents
              </div>

            </div>

          ) : (

            /* CHAT MESSAGES */
            <div className="messages-container">

              {messages.map((message, index) => (
                <div
                  className={`message-row ${message.role}`}
                  key={index}
                >

                  {message.role === "assistant" && (
                    <div className="avatar bot-avatar">
                      🤖
                    </div>
                  )}

                  <div className="message-content">

                    <div className="message-label">
                      {message.role === "user"
                        ? "You"
                        : "Employee Service"}
                    </div>

                    <div className="message-bubble">
                      {message.content}
                    </div>

                    {message.sources?.length > 0 && (
                      <div className="sources">
                        <p>📚 Reference Documents</p>

                        {message.sources.map((source, i) => {
                          const name =
                            typeof source === "string"
                              ? source
                              : source.filename ||
                                source.file_name ||
                                source.name ||
                                "Reference document";

                          return (
                            <span
                              className="source-item"
                              key={i}
                            >
                              📄 {name}
                            </span>
                          );
                        })}
                      </div>
                    )}

                  </div>

                  {message.role === "user" && (
                    <div className="avatar user-avatar">
                      👤
                    </div>
                  )}

                </div>
              ))}

              {loading && (
                <div className="message-row assistant">
                  <div className="avatar bot-avatar">🤖</div>

                  <div className="typing-box">
                    <span></span>
                    <span></span>
                    <span></span>
                    <small>Finding your answer...</small>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />

            </div>

          )}

          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}

        </section>

      </main>

      {/* INPUT AREA */}
      <footer className="chat-footer">

        <form
          className="input-container"
          onSubmit={handleSubmit}
        >

          <input 
            ref={inputRef}
            type="text"
            placeholder="Ask your employee service question..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={loading}
          />

          <button
            type="submit"
            className="send-button"
            disabled={!question.trim() || loading}
          >
            {loading ? "..." : "➤"}
          </button>

        </form>

        <p className="footer-note">
          Employee Service AI may make mistakes.
          Please verify important information with HR.
        </p>

      </footer>

    </div>
  );
}

export default App;
