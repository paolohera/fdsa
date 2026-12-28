import { after } from "next/server";
import nodemailer from "nodemailer";
import { createClient } from "@supabase/supabase-js";

// The visitor who triggered the email is signed out and cannot read the
// settings table, so this server-only key is used for that one lookup.
async function getRecipients(): Promise<string | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await supabase
    .from("notification_settings")
    .select("recipients")
    .eq("id", 1)
    .maybeSingle();
  if (error) console.error("Email notification: could not read recipients:", error.message);
  return data?.recipients || null;
}

// Emails the site owner about a new submission, using a Gmail App Password.
// It runs after the response is sent, so a mail problem never blocks or fails
// the visitor's submission.
export function notifyByEmail({
  subject,
  lines,
  replyTo,
}: {
  subject: string;
  lines: string[];
  replyTo?: string;
}) {
  after(async () => {
    const user = process.env.GMAIL_USER;
    const pass = process.env.GMAIL_APP_PASSWORD;
    if (!user || !pass) {
      console.error("Email notification skipped: GMAIL_USER or GMAIL_APP_PASSWORD is not set");
      return;
    }

    const received = new Date().toLocaleString("en-PH", {
      timeZone: "Asia/Manila",
      dateStyle: "medium",
      timeStyle: "short",
    });

    try {
      const transport = nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
      await transport.sendMail({
        from: { name: "FDSA Website", address: user },
        to: (await getRecipients()) || process.env.NOTIFY_EMAIL || user,
        replyTo: replyTo ? { name: "", address: replyTo } : undefined,
        subject,
        // Plain text only, so nothing a visitor types is treated as HTML.
        text: [`Received: ${received}`, "", ...lines].join("\n"),
      });
    } catch (error) {
      console.error("Email notification failed:", error);
    }
  });
}
