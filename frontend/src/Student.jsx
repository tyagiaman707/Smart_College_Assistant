import { useEffect, useState } from "react";
import api, { errorText } from "./api.js";

const API = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

export default function Student({ user, onLogout }) {
  const [docs, setDocs] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [question, setQuestion] = useState("");
  const [chat, setChat] = useState([{ from: "bot", text: "Hello! Ask me anything about the uploaded college documents." }]);
  const [busy, setBusy] = useState(false);

  const loadDocs = async (q = "") => {
    try {
      setDocs((await api.get("/documents", { params: { search: q } })).data);
      setError("");
    } catch (e) {
      setError(errorText(e));
    }
  };
  useEffect(() => { loadDocs(); }, []);

  const ask = async (e) => {
    e.preventDefault();
    if (!question.trim() || busy) return;
    const q = question;
    setChat((c) => [...c, { from: "user", text: q }]);
    setQuestion("");
    setBusy(true);
    try {
      const res = await api.post("/chat", { question: q });
      setChat((c) => [...c, { from: "bot", text: res.data.answer, sources: res.data.sources }]);
    } catch (err) {
      setChat((c) => [...c, { from: "bot", text: errorText(err), error: true }]);
    }
    setBusy(false);
  };

  return (
    <>
      <header className="nav">
        <b><img className="nav-logo" src="/images/kiet-logo.png" alt="" /> Smart College Assistant <span className="tag">Student</span></b>
        <span>{user.fullName || user.username} <button className="btn light" onClick={onLogout}>Logout</button></span>
      </header>
      <main className="container grid">
        <div className="banner student">
          <div><h1>Hello, {user.fullName || user.username}!</h1><p>Browse college documents or ask the assistant a question.</p></div>
        </div>
        <section className="card">
          <h2>College Documents</h2>
          <form className="row" onSubmit={(e) => { e.preventDefault(); loadDocs(search); }}>
            <input placeholder="Search by title or category" value={search} onChange={(e) => setSearch(e.target.value)} />
            <button className="btn">Search</button>
          </form>
          {error && <div className="alert">{error}</div>}
          <div className="scroll"><table>
            <thead><tr><th>Title</th><th>Category</th><th>PDF</th></tr></thead>
            <tbody>
              {docs.map((d) => (
                <tr key={d.id}><td><b>{d.title}</b><div className="muted small">{d.description}</div></td><td>{d.category}</td>
                  <td><a className="btn small" href={`${API}/documents/${d.id}/file`} target="_blank" rel="noreferrer">View</a></td></tr>
              ))}
              {docs.length === 0 && <tr><td colSpan="3" className="muted">No documents found.</td></tr>}
            </tbody></table></div>
        </section>

        <section className="card chatbox">
          <h2>Ask the Assistant</h2>
          <div className="messages">
            {chat.map((m, i) => (
              <div key={i} className={`bubble ${m.from} ${m.error ? "err" : ""}`}>
                {m.text}
                {m.sources?.length > 0 && <div className="small muted">Sources: {m.sources.join(", ")}</div>}
              </div>
            ))}
            {busy && <div className="bubble bot">Thinking...</div>}
          </div>
          <form className="row" onSubmit={ask}>
            <input placeholder="e.g. What is the minimum attendance required?" value={question} onChange={(e) => setQuestion(e.target.value)} />
            <button className="btn" disabled={busy}>Send</button>
          </form>
        </section>
      </main>
    </>
  );
}
