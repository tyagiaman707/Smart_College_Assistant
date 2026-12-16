import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errorText } from "./api.js";
import AuthLayout, { Field } from "./AuthLayout.jsx";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", username: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return setError("Passwords do not match.");
    try {
      await api.post("/auth/register", { fullName: form.fullName, username: form.username, password: form.password });
      navigate("/", { state: { registered: true } });
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <AuthLayout title="Register">
      <form onSubmit={submit}>
        {error && <div className="alert">{error}</div>}
        <Field label="Full Name" icon="🧑" value={form.fullName} onChange={set("fullName")} required />
        <Field label="User Name" icon="👤" value={form.username} onChange={set("username")} placeholder="min 4 characters" required />
        <Field label="Password" type="password" value={form.password} onChange={set("password")} placeholder="min 6 characters" required />
        <Field label="Confirm" type="password" value={form.confirm} onChange={set("confirm")} required />
        <div className="center"><button className="btn login-btn">Register</button></div>
        <p className="center small">Already registered? <Link to="/">Sign in</Link></p>
      </form>
    </AuthLayout>
  );
}
