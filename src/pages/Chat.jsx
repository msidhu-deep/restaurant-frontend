// Chat page - talks to the AI menu assistant on the backend
import { useState } from "react";
import { api } from "../api";

function Chat() {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: 'Hi! Ask me about specials, vegetarian meals, desserts, ingredients, or "something under $15".',
    },
  ]);
  const [input, setInput] = useState("");

  async function handleSend(e) {
    e.preventDefault();
    if (input.trim() === "") return;

    const userMessage = { sender: "user", text: input };
    setMessages((old) => [...old, userMessage]);
    setInput("");

    try {
      const data = await api("/chat", "POST", { message: userMessage.text });
      setMessages((old) => [...old, { sender: "bot", text: data.reply }]);
    } catch (err) {
      setMessages((old) => [
        ...old,
        { sender: "bot", text: "Sorry, something went wrong: " + err.message },
      ]);
    }
  }

  return (
    <div>
      <h1>Chat Assistant</h1>

      <div>
        {messages.map((msg, index) => (
          <p key={index}>
            <strong>{msg.sender === "user" ? "You" : "Assistant"}:</strong>{" "}
            {msg.text}
          </p>
        ))}
      </div>

      <form onSubmit={handleSend}>
        <input
          type="text"
          placeholder="Type your question"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}

export default Chat;
//===============Done==========================