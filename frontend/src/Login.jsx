import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api, { errorText } from "./api.js";
import AuthLayout, { Field } from "./AuthLayout.jsx";

export default function Login({ onLogin }) {
  const location = useLocation();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try {
      onLogin((await api.post("/auth/login", form)).data);
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <AuthLayout title="Sign In">
      <form onSubmit={submit}>
        {location.state?.registered && <div className="ok">Registration successful. Please sign in.</div>}
        {error && <div className="alert">{error}</div>}
        <Field label="User Name" icon="👤" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
        <Field label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <div className="center"><button className="btn login-btn">Login</button></div>
        <p className="center small">New student? <Link to="/register">Create an account</Link></p>
      </form>
    </AuthLayout>
  );
}
