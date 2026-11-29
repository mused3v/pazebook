"use client";

import { useState } from "react";

/** Password field with a show/hide eye toggle. Thin line icons only,
 *  matching the site's icon style. The toggle never submits the form. */
const EYE = "M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z";
const EYE_OFF = "M4 4l16 16 M9.9 6.2A9.4 9.4 0 0 1 12 5.8c6 0 9.5 6.2 9.5 6.2a17.6 17.6 0 0 1-2.7 3.5M6 8A16.9 16.9 0 0 0 2.5 12S6 18.2 12 18.2c1.2 0 2.3-.2 3.3-.6 M9.9 9.9a3 3 0 0 0 4.2 4.2";

export default function PasswordInput({
  value, onChange, autoComplete, required,
}: {
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
  required?: boolean;
}) {
  const [show, setShow] = useState(false);
  return (
    <span className="pw-wrap">
      <input
        className="owner-input pw-input"
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
      />
      <button
        type="button"
        className="pw-toggle"
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
        onClick={() => setShow((s) => !s)}
        tabIndex={-1}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={show ? EYE_OFF : EYE} />
        </svg>
      </button>
    </span>
  );
}
