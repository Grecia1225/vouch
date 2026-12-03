import { useEffect, useState } from "react";
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Auth from "./pages/Auth.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Verify from "./pages/Verify.jsx";
import Analyzer from "./pages/Analyzer.jsx";
import Independent from "./pages/Independent.jsx";
import PublicProof from "./pages/PublicProof.jsx";
import { clearSession, getJson, getUser } from "./api.js";

const NETWORK_LABELS = {
  localhost: "Local Hardhat",
  hardhat: "Local Hardhat",
  polygonAmoy: "Polygon Amoy",
  amoy: "Polygon Amoy",
  polygon: "Polygon",
  mainnet: "Polygon",
};

const shortAddress = (value) => (value ? `${value.slice(0, 6)}…${value.slice(-4)}` : "");

function initialTheme() {
  const saved = typeof localStorage !== "undefined" ? localStorage.getItem("vouch_theme") : null;
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function App() {
  const [user, setUser] = useState(getUser());
  const [cfg, setCfg] = useState(null);
  const [theme, setTheme] = useState(initialTheme);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => { getJson("/config").then(setCfg).catch(() => {}); }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("vouch_theme", theme);
  }, [theme]);

  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);

  const logout = () => {
    clearSession();
    setUser(null);
    navigate("/login");
  };

  const network = cfg ? NETWORK_LABELS[cfg.network] || cfg.network : null;

  return (
    <>
      <header className="site-header">
        <div className="wrap">
          <div className="masthead">
            <Link to="/" className="wordmark">Vouch<span>.</span></Link>
            <div className="chain-status">
              {cfg && cfg.contract ? (
                <>
                  <b><span className="live-dot" />{network}</b>
                  <span className="mono">{shortAddress(cfg.contract)}</span>
                </>
              ) : (
                <>
                  <b>Digital notary</b>
                  <span>Private file. Public proof.</span>
                </>
              )}
            </div>
          </div>

          <div className="nav-bar">
            <nav className="main-nav" aria-label="Primary">
              <NavLink to="/analyze" className="nav-link">Analyse</NavLink>
              <NavLink to="/verify" className="nav-link">Verify</NavLink>
              <NavLink to="/independent" className="nav-link">Independent check</NavLink>
              {user && <NavLink to="/dashboard" className="nav-link">My documents</NavLink>}
            </nav>
            <div className="nav-actions">
              <button
                type="button"
                className="theme-toggle"
                onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
                title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              >
                {theme === "dark" ? "☀" : "☾"}
              </button>
              {user ? (
                <>
                  <span className="nav-user" title={user.email}>{user.name}</span>
                  <button className="nav-logout" onClick={logout}>Log out</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="nav-link nav-login">Log in</Link>
                  <Link to="/register" className="btn small">Get started</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route path="/login" element={<Auth mode="login" onAuth={setUser} />} />
          <Route path="/register" element={<Auth mode="register" onAuth={setUser} />} />
          <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/analyze" element={<Analyzer />} />
          <Route path="/independent" element={<Independent />} />
          <Route path="/v/:token" element={<PublicProof />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <span className="wordmark">Vouch<span>.</span></span>
          <span>Tamper-evident proof of existence. Not legal advice.</span>
        </div>
      </footer>
    </>
  );
}

function Home({ user }) {
  const steps = [
    ["01", "Upload", "Add a contract, certificate, photo, or voice note. Your file stays private."],
    ["02", "Fingerprint", "We compute a SHA-256 hash in your browser. One changed bit breaks the match."],
    ["03", "Anchor", "A smart contract records the fingerprint and blockchain timestamp, publicly."],
    ["04", "Prove", "Share a QR certificate. Anyone verifies it in seconds, without an account."],
  ];

  return (
    <>
      <section className="hero hero--staged">
        <div className="hero-bg" aria-hidden="true">
          <span className="hero-blob hero-blob--a" />
          <span className="hero-blob hero-blob--b" />
          <span className="hero-grid" />
        </div>
        <div className="hero-content">
          <p className="eyebrow hero-eyebrow">Blockchain-anchored proof</p>
          <h1>Proof that<br /><em>holds up.</em></h1>
          <p className="lede hero-lede">
            Fingerprint any file with SHA-256, anchor it on-chain, and hand over a QR certificate
            anyone can verify in seconds. Your document never leaves your control.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-hero" to={user ? "/dashboard" : "/register"}>
              Notarize a document
              <span className="btn-arrow" aria-hidden="true">→</span>
            </Link>
            <Link className="btn outline btn-hero-outline" to="/verify">Verify a file</Link>
          </div>
          <div className="hero-meta">
            <span className="hero-meta-item">No file stored</span>
            <span className="hero-meta-dot" aria-hidden="true" />
            <span className="hero-meta-item">Verify without login</span>
            <span className="hero-meta-dot" aria-hidden="true" />
            <span className="hero-meta-item">Hash-only public record</span>
          </div>
        </div>

        <aside className="proof-panel" aria-label="Example Vouch record">
          <div className="proof-panel-head">
            <div>
              <p className="proof-panel-label">Vouch record</p>
              <p className="proof-panel-title">Proof of existence</p>
            </div>
            <span className="proof-panel-chip">Verified</span>
          </div>
          <div className="proof-panel-body">
            <div className="proof-field">
              <span className="proof-field-label">Fingerprint</span>
              <span className="proof-field-value mono">SHA-256 · 64 hex</span>
            </div>
            <div className="proof-field">
              <span className="proof-field-label">Anchored</span>
              <span className="proof-field-value">Public blockchain timestamp</span>
            </div>
            <div className="proof-field">
              <span className="proof-field-label">Your file</span>
              <span className="proof-field-value">Never on-chain or public</span>
            </div>
            <div className="proof-field proof-field--last">
              <span className="proof-field-label">Share</span>
              <span className="proof-field-value">QR certificate or link</span>
            </div>
          </div>
          <div className="proof-panel-foot">
            <span className="proof-panel-note">Only the owner decides what details to reveal.</span>
          </div>
        </aside>
      </section>

      <section className="trust-strip" aria-label="Key guarantees">
        <div className="trust-item"><span className="trust-num">01</span><div><strong>Private</strong><p>Your file never leaves your device.</p></div></div>
        <div className="trust-item"><span className="trust-num">02</span><div><strong>Exact</strong><p>One changed bit fails verification.</p></div></div>
        <div className="trust-item"><span className="trust-num">03</span><div><strong>Anchored</strong><p>A public, time-stamped fingerprint.</p></div></div>
        <div className="trust-item"><span className="trust-num">04</span><div><strong>Portable</strong><p>Verify with a QR scan, no login.</p></div></div>
      </section>

      <div className="section-head section-head--home">
        <div>
          <p className="eyebrow">How it works</p>
          <h2>Four steps to a proof you can share.</h2>
        </div>
        <p className="muted section-head-note">Built for contracts, certificates, evidence photos, and voice notes.</p>
      </div>
      <section className="steps steps--home">
        {steps.map(([n, title, description]) => (
          <div className="step" key={n}>
            <div className="num">{n}</div>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        ))}
      </section>

      <p className="disclaimer">
        Vouch provides tamper-evident proof of existence and integrity. It is not a statutory notarial act,
        and it does not prove authorship or that content is true.
      </p>
    </>
  );
}