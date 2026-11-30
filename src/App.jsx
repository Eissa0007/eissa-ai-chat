import { useState, useEffect, useRef } from 'react';
import {
  sendMessageToAgent,
  loadSavedMessages,
  saveMessages,
  resetSession,
} from './services/chat';

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: 'أهلاً بك في Eissa AI Chat! كيف يمكنني مساعدتك اليوم؟',
  time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
};

export default function App() {
  const [messages, setMessages] = useState(() => {
    const saved = loadSavedMessages();
    return saved.length > 0 ? saved : [WELCOME_MESSAGE];
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    saveMessages(messages);
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMsg = {
      id: `user_${Date.now()}`,
      role: 'user',
      text: trimmed,
      time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const replyText = await sendMessageToAgent(trimmed);
      const botMsg = {
        id: `bot_${Date.now()}`,
        role: 'assistant',
        text: replyText,
        time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (error) {
      const errMsg = {
        id: `err_${Date.now()}`,
        role: 'error',
        text: `تعذّر الوصول إلى المساعد: ${error.message}. تأكد من تفعيل الـ Workflow في n8n.`,
        time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    resetSession();
    setMessages([
      {
        ...WELCOME_MESSAGE,
        id: `welcome_${Date.now()}`,
        time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  return (
    <div className="app-container">
      <header className="chat-header">
        <div className="header-info">
          <div className="avatar">AI</div>
          <div>
            <h1>Eissa AI Chat</h1>
            <span className="status">متصل بالوكيل الذكي</span>
          </div>
        </div>
        <button type="button" className="new-chat-btn" onClick={handleNewChat}>
          محادثة جديدة
        </button>
      </header>

      <main className="chat-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`message-row ${msg.role}`}>
            <div className="message-bubble">
              <p className="message-text">{msg.text}</p>
              <span className="message-time">{msg.time}</span>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="message-row assistant">
            <div className="message-bubble typing">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      <form className="chat-input-area" onSubmit={handleSend}>
        <textarea
          rows="1"
          placeholder="اكتب رسالتك هنا..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
        />
        <button type="submit" disabled={!input.trim() || isLoading}>
          إرسال
        </button>
      </form>
    </div>
  );
}
