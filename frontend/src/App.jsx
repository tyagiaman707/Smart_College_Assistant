import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { useState } from "react";
import Login from "./Login.jsx";
import Register from "./Register.jsx";
import Admin from "./Admin.jsx";
import Student from "./Student.jsx";

export default function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user") || "null"));
  const navigate = useNavigate();
  const home = (u) => (u.role === "ADMIN" ? "/admin" : "/student");

  const login = (u) => {
    localStorage.setItem("user", JSON.stringify(u));
    setUser(u);
    navigate(home(u));
  };
  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
    navigate("/");
  };

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={home(user)} /> : <Login onLogin={login} />} />
      <Route path="/register" element={user ? <Navigate to={home(user)} /> : <Register />} />
      <Route path="/admin" element={user?.role === "ADMIN" ? <Admin user={user} onLogout={logout} /> : <Navigate to="/" />} />
      <Route path="/student" element={user ? <Student user={user} onLogout={logout} /> : <Navigate to="/" />} />
    </Routes>
  );
}
