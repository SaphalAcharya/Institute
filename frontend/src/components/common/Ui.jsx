import { useEffect, useState } from "react";
import { AlertCircle, ArrowRight, Check, Search, X } from "lucide-react";

export function PageIntro({ eyebrow, title, description, children }) {
  return (
    <div className="page-intro">
      <div className="page-intro-heading">
        <span className="eyebrow">
          <span className="eyebrow-line" />
          {eyebrow}
        </span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}

export function Field({
  label,
  name,
  type = "text",
  as = "input",
  required,
  className = "",
  accept,
  helper,
  defaultValue,
}) {
  return (
    <label className={`field ${className}`}>
      <span>{label}</span>
      {as === "textarea" ? (
        <textarea name={name} required={required} rows="4" />
      ) : (
        <input name={name} type={type} required={required} accept={accept} defaultValue={defaultValue} />
      )}
      {helper && <small className="field-helper">{helper}</small>}
    </label>
  );
}

export function FormCard({ title, children, onSubmit, busy, success, error }) {
  return (
    <form className="form-card" onSubmit={onSubmit}>
      <h2>{title}</h2>
      {children}
      {success && (
        <div className="form-success">
          <Check size={17} />
          {success}
        </div>
      )}
      {error && <Toast text={errorText(error)} />}
      <button disabled={busy} className="button button-dark">
        {busy ? "Sending…" : "Send details"} <ArrowRight size={15} />
      </button>
    </form>
  );
}

export function errorText(error) {
  if (typeof error === "string" || typeof error === "number") {
    return String(error);
  }
  if (Array.isArray(error)) {
    return error.map(errorText).filter(Boolean).join(", ");
  }
  if (error && typeof error === "object") {
    const messages = Object.entries(error)
      .map(([field, value]) => `${field}: ${errorText(value)}`)
      .join(" · ");
    return messages || "Something went wrong. Please try again.";
  }
  return "Something went wrong. Please try again.";
}

export function Loading() {
  return (
    <div className="loading-state">
      <span className="spinner" />
      Loading your information…
    </div>
  );
}

export function ErrorMessage({ text }) {
  return <Toast text={text} />;
}

export function Toast({ text }) {
  const [visible, setVisible] = useState(Boolean(text));

  useEffect(() => {
    setVisible(Boolean(text));
    if (!text) return undefined;
    const timeout = window.setTimeout(() => setVisible(false), 7000);
    return () => window.clearTimeout(timeout);
  }, [text]);

  if (!text || !visible) return null;

  return (
    <div className="toast toast-error" role="alert" aria-live="assertive">
      <AlertCircle size={16} aria-hidden="true" />
      <span className="toast-message">{text}</span>
      <button
        type="button"
        className="toast-dismiss"
        onClick={() => setVisible(false)}
        aria-label="Dismiss error notification"
      >
        <X size={15} />
      </button>
    </div>
  );
}

export function EmptyState({ text }) {
  return (
    <div className="empty-state">
      <span>
        <Search size={22} />
      </span>
      <p>{text}</p>
    </div>
  );
}
