import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { UpdateProfileBody } from "@workspace/api-zod";

const router: IRouter = Router();

async function getOrCreateUser(clerkId: string) {
  let [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);
  if (!user) {
    [user] = await db
      .insert(usersTable)
      .values({ clerkId, preferredCurrency: "USD", preferredLanguage: "en" })
      .returning();
  }
  return user;
}

router.get("/profile", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const user = await getOrCreateUser(clerkId);
  res.json({
    id: user.id,
    clerkId: user.clerkId,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    preferredCurrency: user.preferredCurrency,
    preferredLanguage: user.preferredLanguage,
    shippingCountry: user.shippingCountry,
    shippingAddress: user.shippingAddress,
    createdAt: user.createdAt.toISOString(),
  });
});

router.patch("/profile", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const user = await getOrCreateUser(clerkId);

  const [updated] = await db
    .update(usersTable)
    .set(parsed.data)
    .where(eq(usersTable.id, user.id))
    .returning();

  res.json({
    id: updated.id,
    clerkId: updated.clerkId,
    email: updated.email,
    name: updated.name,
    avatarUrl: updated.avatarUrl,
    preferredCurrency: updated.preferredCurrency,
    preferredLanguage: updated.preferredLanguage,
    shippingCountry: updated.shippingCountry,
    shippingAddress: updated.shippingAddress,
    createdAt: updated.createdAt.toISOString(),
  });
});

export default router;
export { getOrCreateUser };
