import { useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useGoogleLogin } from "@react-oauth/google";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import ThemeSwitcher from "../Components/common/ThemeSwitcher.jsx";
import logo from "../assets/RepoLensLogo.svg";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function Auth() {
  const container = useRef(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setUser } = useAuth();

  const [mode, setMode] = useState("login"); // "login" | "register"
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(searchParams.get("error") ? getErrorMessage(searchParams.get("error")) : "");

  useGSAP(
    () => {
      gsap.fromTo(
        ".auth-element",
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power3.out", clearProps: "all" },
      );
    },
    { scope: container },
  );

  function getErrorMessage(code) {
    const map = {
      google_failed: "Google sign-in failed. Please try again.",
      github_failed: "GitHub sign-in failed. Please try again.",
      google_no_code: "Google sign-in was cancelled.",
      github_no_code: "GitHub sign-in was cancelled.",
      auth_failed: "Authentication failed. Please try again.",
    };
    return map[code] || "Something went wrong. Please try again.";
  }

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const endpoint = mode === "register" ? "/auth/register" : "/auth/login";
      const payload = mode === "register"
        ? { name: form.name, email: form.email, password: form.password }
        : { email: form.email, password: form.password };

      const { data } = await api.post(endpoint, payload);
      setUser(data.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err?.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = useGoogleLogin({
    flow: "implicit",
    onSuccess: async ({ access_token }) => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.post("/auth/google", { accessToken: access_token });
        setUser(data.user);
        navigate("/dashboard");
      } catch (err) {
        setError(err?.response?.data?.message || "Google sign-in failed.");
      } finally {
        setLoading(false);
      }
    },
    onError: () => {
      setError("Google sign-in was cancelled or failed.");
    },
  });

  const inputClass =
    "w-full px-3.5 py-2.5 bg-[var(--surface-2)] border border-[var(--border-default)] rounded-[var(--radius-sm)] font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--border-focus)] transition-colors";

  return (
    <div
      ref={container}
      className="min-h-screen flex flex-col sm:flex-row items-center justify-center p-4 sm:p-6 relative overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)] font-mono selection:bg-[var(--accent-muted)]"
    >
      {/* Unified 48px terminal grid matching Home & Dashboard */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[720px] h-[360px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at top, var(--accent-subtle) 0%, transparent 72%)",
        }}
      />

      {/* Top Navigation Row */}
      <div className="w-full sm:w-auto flex items-center justify-between sm:block mb-4 sm:mb-0 z-10">
        <Link
          to="/"
          className="auth-element sm:fixed sm:top-6 sm:left-6 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] group"
        >
          <span className="group-hover:-translate-x-1 transition-transform">←</span> Back
        </Link>
        <div className="sm:fixed sm:top-6 sm:right-6">
          <ThemeSwitcher compact />
        </div>
      </div>

      {/* Card */}
      <div className="w-full max-w-md relative z-10 auth-element">
        <div
          className="relative overflow-hidden p-5 sm:p-8 rounded-[var(--radius-lg)] bg-[var(--surface-1)] border border-[var(--border-default)]"
          style={{ boxShadow: "var(--shadow-lg)" }}
        >
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--accent-muted)] to-transparent" />

          {/* Header */}
          <div className="mb-6 text-center">
            <div className="flex items-center justify-center gap-2 mb-3">
              <img src={logo} alt="RepoLens" className="w-8 h-8 rounded-[var(--radius-sm)]" />
            </div>
            <div className="inline-block border border-[var(--accent-muted)] bg-[var(--accent-subtle)] text-[var(--accent)] rounded-[var(--radius-xs)] px-3 py-1 text-[10px] font-mono tracking-[0.14em] uppercase mb-3">
              RepoLens V2 · Code Intelligence
            </div>
            <h2 className="text-xl sm:text-2xl font-mono font-bold tracking-tight text-[var(--text-primary)] mb-1 uppercase">
              {mode === "login" ? "WELCOME BACK" : "CREATE ACCOUNT"}
            </h2>
            <p className="text-[11px] font-mono text-[var(--text-secondary)] uppercase tracking-[0.14em]">
              {mode === "login" ? "Sign in to continue" : "Start exploring your repos"}
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="flex mb-5 border border-[var(--border-default)] rounded-[var(--radius-sm)] bg-[var(--surface-2)] p-0.5">
            {["login", "register"].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => { setMode(m); setError(""); }}
                className={`flex-1 py-2 text-[10px] font-mono uppercase tracking-[0.14em] rounded-[var(--radius-xs)] transition-all cursor-pointer ${
                  mode === m
                    ? "bg-[var(--surface-1)] text-[var(--text-primary)] font-semibold shadow-[var(--shadow-xs)]"
                    : "text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
                }`}
              >
                {m === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 px-3 py-2 text-[11px] font-mono text-[var(--danger)] bg-[var(--danger-bg)] border border-[var(--danger-border)] rounded-[var(--radius-sm)]">
              {error}
            </div>
          )}

          {/* Email/Password Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5 mb-5">
            {mode === "register" && (
              <div>
                <label className="block text-[10px] font-mono text-[var(--text-secondary)] uppercase tracking-[0.12em] mb-1.5">
                  Full Name
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Jane Doe"
                  required
                  className={inputClass}
                />
              </div>
            )}
            <div>
              <label className="block text-[10px] font-mono text-[var(--text-secondary)] uppercase tracking-[0.12em] mb-1.5">
                Email
              </label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-[var(--text-secondary)] uppercase tracking-[0.12em] mb-1.5">
                Password
              </label>
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                minLength={6}
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 text-[11px] font-mono font-bold tracking-[0.14em] uppercase rounded-[var(--radius-sm)] bg-[var(--cta-bg)] text-[var(--cta-fg)] hover:bg-[var(--cta-hover)] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-[var(--border-default)]" />
            <span className="text-[10px] font-mono text-[var(--text-tertiary)] uppercase tracking-[0.12em]">
              or continue with
            </span>
            <div className="flex-1 h-px bg-[var(--border-default)]" />
          </div>

          {/* OAuth Buttons */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => handleGoogleLogin()}
              className="w-full flex items-center justify-center gap-3 py-2.5 text-[11px] font-mono font-semibold tracking-[0.12em] uppercase rounded-[var(--radius-sm)] bg-[var(--surface-2)] border border-[var(--border-default)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3C17.782 1.145 15.055 0 12 0 7.27 0 3.198 2.698 1.24 6.65l4.026 3.115Z"/>
                <path fill="#34A853" d="M16.04 18.013c-1.09.703-2.474 1.078-4.04 1.078a7.077 7.077 0 0 1-6.723-4.823l-4.04 3.067A11.965 11.965 0 0 0 12 24c2.933 0 5.735-1.043 7.834-3l-3.793-2.987Z"/>
                <path fill="#4A90E2" d="M19.834 21c2.195-2.048 3.62-5.096 3.62-9 0-.71-.109-1.473-.272-2.182H12v4.637h6.436c-.317 1.559-1.17 2.766-2.395 3.558L19.834 21Z"/>
                <path fill="#FBBC05" d="M5.277 14.268A7.12 7.12 0 0 1 4.909 12c0-.782.125-1.533.357-2.235L1.24 6.65A11.934 11.934 0 0 0 0 12c0 1.92.445 3.73 1.237 5.335l4.04-3.067Z"/>
              </svg>
              Continue with Google
            </button>

            <button
              type="button"
              onClick={() => { window.location.href = `${API_URL}/auth/github`; }}
              className="w-full flex items-center justify-center gap-3 py-2.5 text-[11px] font-mono font-semibold tracking-[0.12em] uppercase rounded-[var(--radius-sm)] bg-[var(--surface-2)] border border-[var(--border-default)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              Continue with GitHub
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
