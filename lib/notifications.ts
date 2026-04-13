import StatusEmail from "@/emails/status-email";
import { store } from "@/lib/domain/store";
import { env } from "@/lib/env";
import { getResendClient } from "@/lib/resend";

interface NotifyInput {
  caseId: string;
  recipient: string;
  templateKey:
    | "case_received"
    | "payment_link"
    | "payment_confirmed"
    | "more_info_required"
    | "live_call_required"
    | "prescription_sent"
    | "status_link";
  subject: string;
  preview: string;
  body: string;
  statusUrl?: string;
}

export async function sendStatusNotification(input: NotifyInput) {
  const resend = getResendClient();
  if (resend) {
    await resend.emails.send({
      from: env.fromEmail,
      to: input.recipient,
      subject: input.subject,
      react: StatusEmail({
        preview: input.preview,
        body: input.body,
        statusUrl: input.statusUrl
      })
    });
  }

  store.logNotification({
    caseId: input.caseId,
    channel: "email",
    recipient: input.recipient,
    templateKey: input.templateKey,
    payload: {
      subject: input.subject,
      preview: input.preview,
      statusUrl: input.statusUrl ?? ""
    }
  });

  return { sent: true, provider: resend ? "resend" : "demo" };
}

export function logSmsPlaceholder(caseId: string, recipient: string, message: string) {
  store.logNotification({
    caseId,
    channel: "sms_placeholder",
    recipient,
    templateKey: "status_link",
    payload: {
      message
    }
  });
}
