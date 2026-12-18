import "server-only";
import { db } from "@/lib/db";
import { renderBrandedEmail, sendEmail } from "@/lib/email/sender";

function adminReviewUrl() {
  const configured = process.env.AUTH_URL;
  const base = configured && (configured.startsWith("https://") || process.env.NODE_ENV !== "production")
    ? configured
    : process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "https://wounds-to-wings.vercel.app";
  return new URL("/admin/payments", base).toString();
}

export async function sendPaymentAdminNotification(subject: string, title: string, paragraphs: string[]) {
  const admins = await db.user.findMany({ where: { role: "ADMIN", isActive: true }, select: { email: true } });
  const recipients = [...new Set([...admins.map((admin) => admin.email), process.env.ADMIN_NOTIFICATION_EMAIL].filter((email): email is string => Boolean(email?.trim())))];
  if (recipients.length === 0) throw new Error("No administrator notification recipient is configured.");

  const content = renderBrandedEmail({
    preheader: subject,
    title,
    paragraphs,
    buttonLabel: "Open payment review",
    actionUrl: adminReviewUrl(),
    ignoreNote: "This message was sent automatically by SamEduHub after a bank-transfer payment event.",
  });
  await sendEmail({ to: recipients, subject, text: content.text, html: content.html });
}
