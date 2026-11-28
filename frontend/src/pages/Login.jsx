import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../services/api";
import { Field, Toast } from "../components/common/Ui";
import { photos } from "../assets/photos";

export function LoginPage({ onLogin }) {
  const navigate = useNavigate(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(e.currentTarget);
    try {
      const { data } = await api.post("/auth/token/", {
        username: form.get("username"),
        password: form.get("password"),
      });
      localStorage.setItem("mirror_access", data.access);
      localStorage.setItem("mirror_refresh", data.refresh);
      const me = await api.get("/auth/me/");
      onLogin(me.data);
      navigate(me.data.role === "student" ? "/portal" : "/dashboard");
    } catch {
      setError("We couldn’t sign you in. Check your username and password.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="login-page">
      <div
        className="login-image"
        style={{ backgroundImage: `url(${photos.coffee})` }}
      >
        <span className="eyebrow">A practice worth pursuing</span>
        <h2>
          Make good
          <br />
          <em>things happen.</em>
        </h2>
      </div>
      <div className="login-panel">
        <Link to="/" className="brand">
          <span className="brand-mark">M</span>
          <span>
            MIRROR <small>INSTITUTE</small>
          </span>
        </Link>
        <div>
          <span className="eyebrow">Welcome back</span>
          <h1>Good to see you.</h1>
          <p>Sign in to your learning space.</p>
          <form className="login-form" onSubmit={submit}>
            <Field label="Username" name="username" required />
            <Field label="Password" name="password" type="password" required />
            {error && <Toast text={error} />}
            <button disabled={busy} className="button button-dark">
              {busy ? "Signing in…" : "Sign in"} <ArrowRight size={15} />
            </button>
          </form>
          <p className="login-foot">
            New to Mirror? <Link to="/admission">Start an application</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
