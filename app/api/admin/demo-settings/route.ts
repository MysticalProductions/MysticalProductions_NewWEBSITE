import { NextRequest } from "next/server";
import { z } from "zod";
import { connectDb } from "@backend/db";
import { SiteSettingModel } from "@backend/db/models";
import { isEmailProviderConfigured } from "@backend/mail/send-demo-notification";
import { ok, handleRouteError, requireAuth } from "@backend/api/http";

const DEMO_NOTIFICATION_EMAIL_KEY = "demo_notification_email";

const updateSettingSchema = z.object({
  notificationEmail: z
    .string()
    .trim()
    .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
      message: "Please enter a valid email address",
    }),
});

export async function GET() {
  try {
    const auth = await requireAuth();
    if ("error" in auth) return auth.error;

    await connectDb();

    const setting = await SiteSettingModel.findOne({ key: DEMO_NOTIFICATION_EMAIL_KEY }).lean<{
      value?: string;
      updatedAt?: Date;
      updatedBy?: string;
    }>();

    return ok({
      notificationEmail: setting?.value ?? "",
      updatedAt: setting?.updatedAt ? new Date(setting.updatedAt).toISOString() : null,
      updatedBy: setting?.updatedBy ?? "",
      emailProviderConfigured: isEmailProviderConfigured(),
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAuth();
    if ("error" in auth) return auth.error;

    await connectDb();
    const body = updateSettingSchema.parse(await req.json());

    const updated = await SiteSettingModel.findOneAndUpdate(
      { key: DEMO_NOTIFICATION_EMAIL_KEY },
      {
        key: DEMO_NOTIFICATION_EMAIL_KEY,
        value: body.notificationEmail,
        updatedBy: auth.user.email,
      },
      { upsert: true, new: true },
    ).lean<{ value?: string; updatedAt?: Date; updatedBy?: string }>();

    return ok({
      notificationEmail: updated?.value ?? body.notificationEmail,
      updatedAt: updated?.updatedAt ? new Date(updated.updatedAt).toISOString() : new Date().toISOString(),
      updatedBy: updated?.updatedBy ?? auth.user.email,
      emailProviderConfigured: isEmailProviderConfigured(),
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
