const RESEND_API_KEY = process.env.RESEND_API_KEY;
const EMAIL_FROM = process.env.EMAIL_FROM || "FreshAI <onboarding@resend.dev>";

export function isEmailConfigured() {
  return Boolean(RESEND_API_KEY);
}

export async function sendCareerEmail({ to, subject, html }) {
  if (!RESEND_API_KEY) {
    return {
      sent: false,
      reason: "RESEND_API_KEY is not configured on the server.",
    };
  }

  if (!to || !subject || !html) {
    return { sent: false, reason: "Missing email recipient, subject, or body." };
  }

  let lastError = "";
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: EMAIL_FROM,
          to: [to],
          subject,
          html,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        return { sent: true, id: data.id };
      }

      const errText = await res.text();
      lastError = `HTTP ${res.status}: ${errText}`;
      if (res.status < 500) break; // Do not retry 4xx
    } catch (err) {
      lastError = err.message || "Network error";
    }
  }

  console.error("Email delivery failed:", lastError);
  return { sent: false, reason: lastError };
}
