import { useEffect, useState } from "react";
import api, { errorText } from "./api.js";

const API = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

export default function Admin({ user, onLogout }) {
  const [tab, setTab] = useState("documents");
  const [docs, setDocs] = useState([]);
  const [cats, setCats] = useState([]);
  const [msg, setMsg] = useState(null); // {type, text}
  const [docForm, setDocForm] = useState(null); // null = hidden
  const [catForm, setCatForm] = useState(null);
  const [viewDoc, setViewDoc] = useState(null);

  const load = async () => {
    try {
      setDocs((await api.get("/documents")).data);
      setCats((await api.get("/categories")).data);
    } catch (e) {
      setMsg({ type: "alert", text: errorText(e) });
    }
  };
  useEffect(() => { load(); }, []);

  const run = async (action, okText) => {
    try {
      await action();
      setMsg({ type: "ok", text: okText });
      setDocForm(null);
      setCatForm(null);
      load();
    } catch (e) {
      setMsg({ type: "alert", text: errorText(e) });
    }
  };

  // ----- documents -----
  const saveDoc = (e) => {
    e.preventDefault();
    const f = docForm;
    if (f.id) return run(() => api.put(`/documents/${f.id}`, f), "Document updated.");
    if (!f.file) return setMsg({ type: "alert", text: "Please choose a PDF file." });
    const data = new FormData();
    data.append("file", f.file);
    data.append("title", f.title || "");
    data.append("description", f.description || "");
    data.append("category", f.category || "");
    run(() => api.post("/documents", data), "Document uploaded and processed.");
  };
  const deleteDoc = (d) => window.confirm(`Delete "${d.title}"?`) && run(() => api.delete(`/documents/${d.id}`), "Document deleted.");

  // ----- categories -----
  const saveCat = (e) => {
    e.preventDefault();
    const f = catForm;
    run(() => (f.id ? api.put(`/categories/${f.id}`, f) : api.post("/categories", f)), f.id ? "Category updated." : "Category added.");
  };
  const deleteCat = (c) => window.confirm(`Delete category "${c.name}"?`) && run(() => api.delete(`/categories/${c.id}`), "Category deleted.");

  return (
    <>
      <header className="nav">
        <b><img className="nav-logo" src="/images/kiet-logo.png" alt="" /> Smart College Assistant <span className="tag">Admin</span></b>
        <span>{user.fullName || user.username} <button className="btn light" onClick={onLogout}>Logout</button></span>
      </header>
      <main className="container">
        <div className="banner">
          <div><h1>Admin Dashboard</h1><p>Manage college documents and categories.</p></div>
          <div className="stats"><div><b>{docs.length}</b><span>Documents</span></div><div><b>{cats.length}</b><span>Categories</span></div></div>
        </div>
        <div className="tabs">
          <button className={tab === "documents" ? "active" : ""} onClick={() => setTab("documents")}>Documents</button>
          <button className={tab === "categories" ? "active" : ""} onClick={() => setTab("categories")}>Categories</button>
        </div>
        {msg && <div className={msg.type}>{msg.text}</div>}

        {tab === "documents" && (
          <section className="card">
            <div className="row"><h2>Documents</h2>
              <button className="btn" onClick={() => setDocForm({ title: "", description: "", category: cats[0]?.name || "" })}>+ Add Document</button></div>
            {docForm && (
              <form className="form" onSubmit={saveDoc}>
                <input placeholder="Title" value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} required />
                <input placeholder="Description" value={docForm.description || ""} onChange={(e) => setDocForm({ ...docForm, description: e.target.value })} />
                <select value={docForm.category || ""} onChange={(e) => setDocForm({ ...docForm, category: e.target.value })}>
                  <option value="">-- Category --</option>
                  {cats.map((c) => <option key={c.id}>{c.name}</option>)}
                </select>
                {!docForm.id && <input type="file" accept="application/pdf" onChange={(e) => setDocForm({ ...docForm, file: e.target.files[0] })} />}
                <div><button className="btn">{docForm.id ? "Update" : "Upload"}</button>{" "}
                  <button type="button" className="btn light" onClick={() => setDocForm(null)}>Cancel</button></div>
              </form>
            )}
            <div className="scroll"><table>
              <thead><tr><th>Title</th><th>Category</th><th>Description</th><th>Actions</th></tr></thead>
              <tbody>
                {docs.map((d) => (
                  <tr key={d.id}><td>{d.title}</td><td>{d.category}</td><td>{d.description}</td>
                    <td className="actions">
                      <button className="btn small" onClick={() => setViewDoc(d)}>View</button>
                      <button className="btn small" onClick={() => setDocForm(d)}>Edit</button>
                      <button className="btn small danger" onClick={() => deleteDoc(d)}>Delete</button></td></tr>
                ))}
                {docs.length === 0 && <tr><td colSpan="4" className="muted">No documents uploaded yet.</td></tr>}
              </tbody></table></div>
            {viewDoc && (
              <div className="card inner"><h3>{viewDoc.title}</h3>
                <p>{viewDoc.description}</p>
                <p className="muted small">Category: {viewDoc.category} | File: {viewDoc.originalFileName} | Chunks stored: {viewDoc.chunkCount}</p>
                <a className="btn small" href={`${API}/documents/${viewDoc.id}/file`} target="_blank" rel="noreferrer">Open PDF</a>{" "}
                <button className="btn light small" onClick={() => setViewDoc(null)}>Close</button></div>
            )}
          </section>
        )}

        {tab === "categories" && (
          <section className="card">
            <div className="row"><h2>Categories</h2>
              <button className="btn" onClick={() => setCatForm({ name: "", description: "" })}>+ Add Category</button></div>
            {catForm && (
              <form className="form" onSubmit={saveCat}>
                <input placeholder="Name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} required />
                <input placeholder="Description" value={catForm.description || ""} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
                <div><button className="btn">{catForm.id ? "Update" : "Save"}</button>{" "}
                  <button type="button" className="btn light" onClick={() => setCatForm(null)}>Cancel</button></div>
              </form>
            )}
            <div className="scroll"><table>
              <thead><tr><th>Name</th><th>Description</th><th>Actions</th></tr></thead>
              <tbody>
                {cats.map((c) => (
                  <tr key={c.id}><td>{c.name}</td><td>{c.description}</td>
                    <td className="actions">
                      <button className="btn small" onClick={() => setCatForm(c)}>Edit</button>
                      <button className="btn small danger" onClick={() => deleteCat(c)}>Delete</button></td></tr>
                ))}
              </tbody></table></div>
          </section>
        )}
      </main>
    </>
  );
}
