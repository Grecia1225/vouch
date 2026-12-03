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
    ["01", "Upload", "Add a contract, certificate, photo or voice note. Your file stays private."],
    ["02", "Fingerprint", "Vouch computes a SHA-256 hash in the browser. One changed bit breaks the match."],
    ["03", "Anchor", "A smart contract records the fingerprint and blockchain timestamp."],
    ["04", "Prove", "Share a QR certificate. Anyone can verify the file in seconds, without an account."],
  ];

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Blockchain-anchored proof</p>
          <h1>Prove a document existed, exactly as it is.</h1>
          <p className="lede">
            Vouch fingerprints your file with SHA-256, anchors the fingerprint on a blockchain, and gives you a
            QR-coded proof certificate anyone can verify in seconds. Your file never goes on-chain.
          </p>
          <div className="hero-actions">
            <Link className="btn" to={user ? "/dashboard" : "/register"}>Notarize a document</Link>
            <Link className="btn outline" to="/verify">Verify a document</Link>
          </div>
          <p className="hero-note">Free to try locally. No account needed to verify a shared proof.</p>
        </div>

        <aside className="proof-card" aria-label="What a Vouch record contains">
          <div className="proof-top">
            <p className="eyebrow">Vouch record</p>
            <span className="proof-badge">Hash only</span>
          </div>
          <div className="proof-line"><span>Fingerprint</span><b className="mono">SHA-256</b></div>
          <div className="proof-line"><span>Anchored</span><b>Blockchain timestamp</b></div>
          <div className="proof-line"><span>Visibility</span><b>File stays private</b></div>
          <div className="proof-line"><span>Verification</span><b>QR certificate</b></div>
          <p className="small">
            The public registry stores a fingerprint, never the document itself. Only its owner chooses what to reveal.
          </p>
        </aside>
      </section>

      <section className="strip" aria-label="What Vouch guarantees">
        <div><strong>Private</strong><span>Your file never leaves your control.</span></div>
        <div><strong>Exact</strong><span>A single changed bit fails verification.</span></div>
        <div><strong>Anchored</strong><span>A public timestamp anyone can read.</span></div>
        <div><strong>Portable</strong><span>Share a QR certificate in seconds.</span></div>
      </section>

      <div className="section-head">
        <h2>How it works</h2>
        <p className="muted">Four steps from file to proof.</p>
      </div>
      <section className="steps">
        {steps.map(([n, title, description]) => (
          <div className="step" key={n}>
            <div className="num">{n}</div>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        ))}
      </section>

      <p className="disclaimer">
        Vouch provides tamper-evident proof of existence and integrity. It is not by itself a statutory notarial act,
        and it does not prove who wrote a document or that its contents are true.
      </p>
    </>
  );
}
