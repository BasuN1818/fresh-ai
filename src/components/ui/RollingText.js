"use client";

/**
 * Reusable letter-by-letter rolling text effect for button labels.
 * - Slides the original label up and out while a copy rolls in from below.
 * - Total stagger is capped around ~0.3s regardless of label length.
 * - Reserves exact natural text dimensions so button size never changes.
 * - Screen readers read the label only once via sr-only + aria-hidden.
 */
export default function RollingText({ text, children, className = "" }) {
  const label = typeof text === "string" ? text : typeof children === "string" ? children : "";

  if (!label) {
    return children ?? null;
  }

  const chars = Array.from(label);
  const maxStagger = 0.24; // keeps total letter wave around ~0.3s including transition
  const step = chars.length > 1 ? maxStagger / (chars.length - 1) : 0;

  return (
    <span className={`rolling-text-wrap ${className}`}>
      <span className="sr-only">{label}</span>
      <span aria-hidden="true" className="rolling-text">
        {chars.map((char, i) => {
          const delay = `${(i * step).toFixed(3)}s`;
          const display = char === " " ? "\u00A0" : char;
          return (
            <span
              key={i}
              className="rolling-char"
              style={{ "--roll-delay": delay }}
            >
              <span className="rolling-char-top">{display}</span>
              <span className="rolling-char-bottom">{display}</span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
