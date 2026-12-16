import { useState } from "react";

// Shared layout: full-screen college photo with a centered card (Login and Register)
export default function AuthLayout({ title, children }) {
  return (
    <div className="auth-page">
      <div className="auth-band" />
      <div className="auth-card">
        <div className="auth-brand">
          <img src="/images/kiet-logo.png" alt="KIET Group of Institutions" />
          <div className="divider" />
          <div className="app-name">
            <b>Smart College Assistant</b>
            <span>AI-Based College Information System</span>
          </div>
        </div>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

// One form row: label on the left, input with an icon on the right
export function Field({ label, icon, type = "text", ...props }) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div className="field">
      <label>{label}</label>
      <div className="input-wrap">
        <input type={isPassword && show ? "text" : type} {...props} />
        {isPassword ? (
          <button type="button" className="eye" onClick={() => setShow(!show)} title={show ? "Hide" : "Show"}>
            {show ? "🙈" : "👁"}
          </button>
        ) : (
          <span className="icon">{icon}</span>
        )}
      </div>
    </div>
  );
}
