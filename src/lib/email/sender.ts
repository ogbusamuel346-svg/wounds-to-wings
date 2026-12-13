import "server-only";
import nodemailer, { type SendMailOptions, type Transporter } from "nodemailer";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured.`);
  return value;
}

let transporter: Transporter | undefined;

function getTransporter(): Transporter {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT ?? "465");
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("SMTP_PORT is invalid.");
    transporter = nodemailer.createTransport({
      host: required("SMTP_HOST"),
      port,
      secure: port === 465,
      auth: { user: required("SMTP_USER"), pass: required("SMTP_PASSWORD") },
    });
  }
  return transporter;
}

export async function sendEmail(message: Omit<SendMailOptions, "from">): Promise<void> {
  await getTransporter().sendMail({ ...message, from: required("SMTP_FROM") });
}

export function getEmailDeliveryFailure(error: unknown): { details: string; message: string } {
  const rawDetails = error instanceof Error ? error.message : "unknown email error";
  const details = rawDetails.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted email]");
  if (/only send testing emails to your own email address/i.test(rawDetails)) {
    return {
      details,
      message: "Resend is in test mode and only allows email to your Resend account address. Verify a sending domain in Resend, set SMTP_FROM to an address on that domain in Vercel, then try again.",
    };
  }
  return {
    details,
    message: "We could not send the verification email. Please check the email service configuration in Vercel and try again.",
  };
}

const PRODUCTION_URL = "https://wounds-to-wings.vercel.app";

function getAuthBaseUrl(): string {
  const configuredUrl = process.env.AUTH_URL?.trim();
  if (process.env.NODE_ENV !== "production") return configuredUrl || "http://localhost:3000";

  if (configuredUrl) {
    try {
      const parsed = new URL(configuredUrl);
      const localHost = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
      if (!localHost) return parsed.origin;
    } catch {
      // Use Vercel's deployment URL if an invalid value was configured.
    }
  }

  const vercelHost = process.env.VERCEL_ENV === "production"
    ? process.env.VERCEL_PROJECT_PRODUCTION_URL
    : process.env.VERCEL_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercelHost ? `https://${vercelHost.replace(/^https?:\/\//, "")}` : PRODUCTION_URL;
}

export function getAuthUrl(path: string, token: string): string {
  const base = getAuthBaseUrl();
  const url = new URL(path, base);
  if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
    throw new Error("AUTH_URL must use HTTPS outside local development.");
  }
  url.searchParams.set("token", token);
  return url.toString();
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]!);
}

export type BrandedEmailContent = {
  preheader: string;
  title: string;
  greetingName?: string;
  paragraphs: string[];
  buttonLabel: string;
  actionUrl: string;
  expiryNote?: string;
  ignoreNote?: string;
};

/** Shared, table-based responsive email layout for account and future product emails. */
export function renderBrandedEmail(content: BrandedEmailContent): { html: string; text: string } {
  const greeting = content.greetingName ? `Hello ${content.greetingName},` : "Hello,";
  const paragraphsHtml = content.paragraphs.map((paragraph) =>
    `<p style="margin:0 0 16px;color:#52657c;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:25px;">${escapeHtml(paragraph)}</p>`,
  ).join("");
  const notesHtml = [content.expiryNote, content.ignoreNote].filter(Boolean).map((note) =>
    `<p style="margin:16px 0 0;color:#6d7d90;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:21px;">${escapeHtml(note!)}</p>`,
  ).join("");
  const text = [
    "SamEduHub", "Wounds to Wings JAMB Practice", "", content.title, "", greeting, "",
    ...content.paragraphs, "", `${content.buttonLabel}: ${content.actionUrl}`,
    content.expiryNote, content.ignoreNote, "", "SamEduHub · Study with purpose. Grow with confidence.",
    "This is an automated account email.",
  ].filter((line): line is string => Boolean(line)).join("\n");

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${escapeHtml(content.title)}</title></head>
<body style="margin:0;padding:0;background:#f3f6fa;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(content.preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;background:#f3f6fa;">
    <tr><td align="center" style="padding:36px 14px 20px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="width:100%;max-width:600px;border-collapse:separate;">
        <tr><td style="padding:0 8px 18px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td align="center" width="36" height="36" style="width:36px;height:36px;border-radius:10px;background:#164b8c;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;">S</td>
            <td style="padding-left:10px;color:#164b8c;font-family:Arial,Helvetica,sans-serif;font-size:18px;font-weight:bold;letter-spacing:-.3px;">SamEduHub</td>
          </tr></table>
          <div style="padding:8px 0 0 46px;color:#75869a;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1px;text-transform:uppercase;">Wounds to Wings JAMB Practice</div>
        </td></tr>
        <tr><td style="padding:0;background:#ffffff;border:1px solid #e5eaf0;border-radius:14px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;">
            <tr><td style="height:5px;background:#f59e0b;border-radius:14px 14px 0 0;font-size:1px;line-height:1px;">&nbsp;</td></tr>
            <tr><td style="padding:34px 36px 38px;">
              <p style="margin:0 0 10px;color:#2878d0;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">Account notification</p>
              <h1 style="margin:0 0 22px;color:#172b45;font-family:Arial,Helvetica,sans-serif;font-size:27px;line-height:34px;letter-spacing:-.5px;">${escapeHtml(content.title)}</h1>
              <p style="margin:0 0 16px;color:#263d59;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;">${escapeHtml(greeting)}</p>
              ${paragraphsHtml}
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 18px;border-collapse:separate;">
                <tr><td align="center" bgcolor="#164b8c" style="border-radius:8px;">
                  <a href="${escapeHtml(content.actionUrl)}" style="display:inline-block;padding:14px 22px;border:1px solid #164b8c;border-radius:8px;background:#164b8c;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;text-decoration:none;">${escapeHtml(content.buttonLabel)}</a>
                </td></tr>
              </table>
              <p style="margin:0;color:#8593a4;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:20px;word-break:break-word;">If the button doesn’t work, copy this link into your browser:<br><a href="${escapeHtml(content.actionUrl)}" style="color:#164b8c;text-decoration:underline;">${escapeHtml(content.actionUrl)}</a></p>
              ${notesHtml}
            </td></tr>
          </table>
        </td></tr>
        <tr><td align="center" style="padding:22px 14px 8px;color:#758397;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:20px;">
          <strong style="color:#52657c;">SamEduHub</strong><br>Study with purpose. Grow with confidence.<br><span style="font-size:11px;">This is an automated account email.</span>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
  return { html, text };
}
