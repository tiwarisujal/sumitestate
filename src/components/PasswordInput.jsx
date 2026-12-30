"use client";
import { useState } from "react";

export default function PasswordInput({
  name,
  label,
  autoComplete = "new-password",
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label>
      {label}
      <span className="password-wrap">
        <input
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          minLength={8}
          required
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onClick={() => setVisible((value) => !value)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {!visible && <path d="M3 3L21 21" strokeLinecap="round" />}
          </svg>
        </button>
      </span>
    </label>
  );
}
