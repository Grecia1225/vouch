import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { postJson, saveSession } from "../api.js";

export default function Auth({ mode, onAuth }) {
  const isRegister = mode === "register";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async () => {
    setError("");
    setBusy(true);
    try {
      const data = await postJson(`/auth/${mode}`, form);
      saveSession(data);
      onAuth(data.user);
      navigate("/dashboard");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card narrow auth-card">
      <p className="eyebrow">{isRegister ? "Create account" : "Welcome back"}</p>
      <h1>{isRegister ? "Start proving." : "Log in to Vouch."}</h1>
      <p className="lede">
        {isRegister
          ? "Create an account to notarize documents and manage your registry."
          : "Log in to notarize documents and manage your registry."}
      </p>
      {isRegister && (
        <label className="block">
          Full name
          <input placeholder="Jane Cooper" autoComplete="name" value={form.name} onChange={set("name")} />
        </label>
      )}
      <label className="block">
        Email
        <input placeholder="you@example.com" type="email" autoComplete="email" value={form.email} onChange={set("email")} />
      </label>
      <label className="block">
        Password
        <input
          placeholder={isRegister ? "At least 8 characters" : "Your password"}
          type="password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          value={form.password}
          onChange={set("password")}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
      </label>
      {error && <p className="error">{error}</p>}
      <button className="btn" disabled={busy} onClick={submit}>
        {busy ? "Please wait…" : isRegister ? "Create account" : "Log in"}
      </button>
      <p className="muted">
        {isRegister ? <>Already registered? <Link to="/login">Log in</Link></> : <>New here? <Link to="/register">Create an account</Link></>}
      </p>
    </section>
  );
}
