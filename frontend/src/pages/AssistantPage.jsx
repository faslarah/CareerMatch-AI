import { ArrowUp, Bot, Sparkles, UserRound } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import api, { getErrorMessage } from "../services/api";
import JobCard from "../components/JobCard";

const suggestions = [
  "What roles might suit my skills?",
  "Find entry-level Python jobs with Django",
  "How can I strengthen my profile?",
];

export default function AssistantPage() {
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get("job_id");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState(jobId ? `Help me evaluate job #${jobId} against my profile.` : "");
  const [conversationId, setConversationId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);
  const loadConversation = async (id) => {
    setError("");
    try {
      const { data } = await api.get("/assistant/conversations/");
      setConversations(data.results || data);
      const conversation = (data.results || data).find((item) => item.id === id);
      if (conversation) { setConversationId(id); setMessages(conversation.messages || []); }
    } catch (e) { setError(getErrorMessage(e)); }
  };
  useEffect(() => { loadConversation(null); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, sending]);
  const send = async (text = input) => {
    if (!text.trim() || sending) return;
    const content = text.trim();
    setInput(""); setError(""); setSending(true);
    setMessages((current) => [...current, { role: "user", content }]);
    try {
      const { data } = await api.post("/assistant/chat/", { message: content, ...(conversationId && { conversation_id: conversationId }) });
      setConversationId(data.conversation_id);
      setMessages((current) => [...current, data.message]);
      const convs = await api.get("/assistant/conversations/");
      setConversations(convs.data.results || convs.data);
    } catch (e) {
      setError(getErrorMessage(e));
      setMessages((current) => current.slice(0, -1));
      setInput(content);
    } finally { setSending(false); }
  };
  const startNew = () => { setConversationId(null); setMessages([]); setError(""); };
  const assistantCards = (message) => {
    const data = message.structured_data || {};
    const rows = data.recommend_jobs?.recommendations || data.search_jobs?.jobs || data.recommendations || data.jobs;
    if (!Array.isArray(rows) || !rows.length) return null;
    return <div className="assistant-job-results">{rows.slice(0, 3).map((job) => <JobCard key={job.id} item={{ job, score: job.match_score, missing_skills: job.missing_skills }} />)}</div>;
  };
  return <div className="assistant-layout">
    <aside className="assistant-side"><div><p className="eyebrow">CAREERMATCH AI</p><h2>Your career sounding board.</h2><p className="muted">Explore job options, talk through your next step, or get a fresh perspective on your profile.</p><button className="button primary full" onClick={startNew}><Sparkles size={16} /> New conversation</button></div>
      <div className="conversation-list"><p className="eyebrow">RECENT CONVERSATIONS</p>{conversations.length ? conversations.slice(0, 8).map((item) => <button key={item.id} onClick={() => loadConversation(item.id)} className={`conversation-link ${conversationId === item.id ? "selected" : ""}`}>{item.title || "New conversation"}</button>) : <p className="small-note">Your conversations will appear here.</p>}</div>
      <div className="assistant-disclaimer">Your career information is used to personalize suggestions. Match scores are not hiring probabilities.</div>
    </aside>
    <section className="chat-panel"><header className="chat-header"><span className="assistant-avatar"><Bot size={18} /></span><div><strong>Career assistant</strong><span><i className="status-dot" /> Ready when you are</span></div></header>
      <div className="chat-body">
        {messages.length === 0 && <div className="chat-welcome"><span className="welcome-bot"><Sparkles size={22} /></span><p className="eyebrow">A LITTLE CAREER CLARITY</p><h2>What would you like to explore?</h2><p className="muted">I can help you think through roles, skills, and next steps.</p><div className="suggestion-list">{suggestions.map((text) => <button onClick={() => send(text)} key={text}>{text}<ArrowUp size={15} /></button>)}</div></div>}
        {messages.map((message, index) => <div key={`${message.id || message.created_at || index}`} className={`chat-message ${message.role}`}><span className={`message-avatar ${message.role}`}>{message.role === "assistant" ? <Bot size={15} /> : <UserRound size={15} />}</span><div className="message-content"><p>{message.content}</p>{message.role === "assistant" && assistantCards(message)}</div></div>)}
        {sending && <div className="chat-message assistant"><span className="message-avatar assistant"><Bot size={15} /></span><div className="typing-indicator"><i /><i /><i /></div></div>}
        {error && <div className="alert error">{error}</div>}<div ref={endRef} />
      </div>
      <form className="chat-input-form" onSubmit={(e) => { e.preventDefault(); send(); }}><input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about roles, skills, or your next step..." disabled={sending} /><button className="send-button" disabled={!input.trim() || sending} aria-label="Send message"><ArrowUp size={18} /></button><small>Career advice is a starting point, not a guarantee of hiring outcomes.</small></form>
    </section>
  </div>;
}
