import { connectDb } from "./index";
import { HomepageBlogSettingsModel, UserModel } from "./models";
import { hashPassword } from "../auth/password";

async function seed() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD?.trim();
  const name = process.env.SEED_ADMIN_NAME?.trim() || "Mystical Admin";

  if (!email || !password) {
    throw new Error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env.local before seeding.");
  }

  await connectDb();

  const existing = await UserModel.findOne({ email }).lean();
  let adminId: unknown = existing?._id;

  if (!existing) {
    const passwordHash = await hashPassword(password);
    const created = await UserModel.create({
      name,
      email,
      passwordHash,
      role: "admin",
      isActive: true,
    });
    adminId = created._id;
    console.log(`Seeded admin user: ${email}`);
  } else {
    console.log(`Admin user already exists: ${email}`);
  }

  await HomepageBlogSettingsModel.updateOne(
    { singletonId: 1 },
    {
      $setOnInsert: {
        singletonId: 1,
        sortMode: "by_date",
        displayLimit: 3,
        updatedBy: adminId,
      },
    },
    { upsert: true },
  );
  console.log("Ensured homepage_blog_settings singleton exists.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
