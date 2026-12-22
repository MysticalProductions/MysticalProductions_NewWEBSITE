import nodemailer from "nodemailer";

export interface DemoLeadEmailPayload {
  fullName: string;
  email: string;
  company: string;
  industry: string;
  interest: string;
  preferredDate?: string;
  timeWindow?: string;
  details?: string;
}

export interface EmailSendResult {
  sent: boolean;
  provider?: "resend" | "smtp";
  error?: string;
}

export function isEmailProviderConfigured(): boolean {
  if (process.env.RESEND_API_KEY) return true;
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) return true;
  return false;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildEmailContent(lead: DemoLeadEmailPayload) {
  const industry = lead.industry?.trim() || "Not specified";
  const subject = `New Book a Demo Request — ${industry} (${lead.company})`;
  const slot =
    [lead.preferredDate, lead.timeWindow].filter(Boolean).join(" · ") || "Not specified";

  const text = [
    "New Book a Demo Request — Mystical Productions",
    "",
    `Submitted Email: ${lead.email}`,
    `Industry Applied For: ${industry}`,
    `Full Name: ${lead.fullName}`,
    `Company: ${lead.company}`,
    `Solution Interest: ${lead.interest || "VR Safety Training"}`,
    `Preferred Slot: ${slot}`,
    lead.details ? `Project Details: ${lead.details}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 580px; margin: 0 auto; background: #0b1122; color: #f8fafc; border-radius: 14px; border: 1px solid #1e2949; overflow: hidden;">
      <div style="background: linear-gradient(90deg, #ff35bf, #562aff); padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 18px; color: #ffffff;">New Book a Demo Request</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: rgba(255,255,255,0.85);">Mystical Productions · Enterprise XR Website</p>
      </div>
      <div style="padding: 24px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 8px 0; color: #94a3b8; width: 170px;">Submitted Email</td>
            <td style="padding: 8px 0; color: #22d3ee; font-weight: 600;">${escapeHtml(lead.email)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #94a3b8;">Industry Applied For</td>
            <td style="padding: 8px 0; color: #ffffff; font-weight: 600;">${escapeHtml(industry)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #94a3b8;">Full Name</td>
            <td style="padding: 8px 0; color: #ffffff;">${escapeHtml(lead.fullName)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #94a3b8;">Company</td>
            <td style="padding: 8px 0; color: #ffffff;">${escapeHtml(lead.company)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #94a3b8;">Solution Interest</td>
            <td style="padding: 8px 0; color: #ffffff;">${escapeHtml(lead.interest || "VR Safety Training")}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #94a3b8;">Preferred Slot</td>
            <td style="padding: 8px 0; color: #ffffff;">${escapeHtml(slot)}</td>
          </tr>
          ${
            lead.details
              ? `<tr>
                  <td style="padding: 8px 0; color: #94a3b8; vertical-align: top;">Project Details</td>
                  <td style="padding: 8px 0; color: #cbd5e1;">${escapeHtml(lead.details)}</td>
                </tr>`
              : ""
          }
        </table>
      </div>
    </div>
  `;

  return { subject, text, html };
}

export async function sendDemoNotificationEmail(
  recipientEmail: string,
  lead: DemoLeadEmailPayload,
): Promise<EmailSendResult> {
  const to = recipientEmail.trim();
  if (!to) {
    return { sent: false, error: "No notification email configured in Admin Panel." };
  }

  const { subject, text, html } = buildEmailContent(lead);

  // 1. Prefer Resend if RESEND_API_KEY is configured
  if (process.env.RESEND_API_KEY) {
    try {
      const from =
        process.env.RESEND_FROM ||
        process.env.SMTP_FROM ||
        "Mystical Productions <onboarding@resend.dev>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: lead.email,
          subject,
          text,
          html,
        }),
      });
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        return { sent: false, provider: "resend", error: `Resend error (${res.status}): ${body}` };
      }
      return { sent: true, provider: "resend" };
    } catch (err) {
      return {
        sent: false,
        provider: "resend",
        error: err instanceof Error ? err.message : "Resend request failed",
      };
    }
  }

  // 2. Fallback to SMTP (Nodemailer — works with Gmail App Password, Zoho, SES, Outlook, etc.)
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const port = Number(process.env.SMTP_PORT || 587);
      const secure = process.env.SMTP_SECURE === "true" || port === 465;
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const from = process.env.SMTP_FROM || `"Mystical Productions" <${process.env.SMTP_USER}>`;
      await transporter.sendMail({
        from,
        to,
        replyTo: lead.email,
        subject,
        text,
        html,
      });
      return { sent: true, provider: "smtp" };
    } catch (err) {
      return {
        sent: false,
        provider: "smtp",
        error: err instanceof Error ? err.message : "SMTP send failed",
      };
    }
  }

  return {
    sent: false,
    error: "Email provider not configured (add SMTP_HOST/SMTP_USER/SMTP_PASS or RESEND_API_KEY in env).",
  };
}
