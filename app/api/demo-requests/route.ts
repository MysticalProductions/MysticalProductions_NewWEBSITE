import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@backend/db";
import { DemoRequestModel, SiteSettingModel } from "@backend/db/models";
import { sendDemoNotificationEmail } from "@backend/mail/send-demo-notification";
import { ok, handleRouteError } from "@backend/api/http";
import { checkRateLimit, getClientIp } from "@backend/security/rate-limit";

export const DEMO_NOTIFICATION_EMAIL_KEY = "demo_notification_email";

const createDemoRequestSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(160),
  email: z.string().trim().email("Valid email is required").max(200),
  company: z.string().trim().min(1, "Company name is required").max(200),
  industry: z.string().trim().max(160).optional().default(""),
  interest: z.string().trim().max(160).optional().default("VR Safety Training"),
  preferredDate: z.string().trim().max(60).optional().default(""),
  timeWindow: z.string().trim().max(80).optional().default(""),
  details: z.string().trim().max(2000).optional().default(""),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit({
      key: `demo-request:${ip}`,
      limit: 5,
      windowMs: 10 * 60 * 1000, // 5 submissions per 10 minutes
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many requests submitted. Please try again in a few minutes." },
        {
          status: 429,
          headers: { "Retry-After": String(rl.retryAfterSeconds) },
        },
      );
    }

    await connectDb();
    const raw = await req.json();
    const parsed = createDemoRequestSchema.parse(raw);

    const industry = parsed.industry || "Not specified";

    // Look up configured admin notification email
    const setting = await SiteSettingModel.findOne({ key: DEMO_NOTIFICATION_EMAIL_KEY }).lean<{
      value?: string;
    }>();
    const recipientEmail = setting?.value?.trim() || "";

    // Send notification email if recipient is configured
    let emailSent = false;
    let emailError = "";
    if (recipientEmail) {
      const result = await sendDemoNotificationEmail(recipientEmail, {
        ...parsed,
        industry,
      });
      emailSent = result.sent;
      emailError = result.error ?? "";
    } else {
      emailError = "No notification email configured in Admin Panel.";
    }

    const created = await DemoRequestModel.create({
      fullName: parsed.fullName,
      email: parsed.email,
      company: parsed.company,
      industry,
      interest: parsed.interest || "VR Safety Training",
      preferredDate: parsed.preferredDate,
      timeWindow: parsed.timeWindow,
      details: parsed.details,
      status: "new",
      notifiedEmail: recipientEmail,
      emailSent,
      emailError,
    });

    return ok({
      id: String(created._id),
      emailSent,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
