import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { eq, and } from "drizzle-orm";
import { db, cartItemsTable, productsTable, categoriesTable } from "@workspace/db";
import { AddCartItemBody, UpdateCartItemBody, UpdateCartItemParams, RemoveCartItemParams } from "@workspace/api-zod";
import { getOrCreateUser } from "./profile";

const router: IRouter = Router();

function formatProduct(p: typeof productsTable.$inferSelect, categoryName?: string | null) {
  return {
    id: p.id,
    name: p.name,
    nameAr: p.nameAr,
    nameFr: p.nameFr,
    description: p.description,
    descriptionAr: p.descriptionAr,
    descriptionFr: p.descriptionFr,
    price: Number(p.price),
    originalPrice: p.originalPrice != null ? Number(p.originalPrice) : null,
    imageUrl: p.imageUrl,
    images: p.images,
    categoryId: p.categoryId,
    categoryName: categoryName ?? null,
    rating: Number(p.rating),
    reviewCount: p.reviewCount,
    soldCount: p.soldCount,
    shippingCost: Number(p.shippingCost),
    freeShipping: p.freeShipping,
    stock: p.stock,
    featured: p.featured,
    createdAt: p.createdAt.toISOString(),
  };
}

router.get("/cart", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) {
    res.json({ items: [], total: 0, itemCount: 0 });
    return;
  }

  const user = await getOrCreateUser(clerkId);

  const rows = await db
    .select({
      cartItem: cartItemsTable,
      product: productsTable,
      categoryName: categoriesTable.name,
    })
    .from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(cartItemsTable.userId, user.id));

  const items = rows.map((r) => ({
    id: r.cartItem.id,
    productId: r.cartItem.productId,
    product: formatProduct(r.product, r.categoryName),
    quantity: r.cartItem.quantity,
    addedAt: r.cartItem.addedAt.toISOString(),
  }));

  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  res.json({ items, total, itemCount });
});

router.post("/cart/items", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = AddCartItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const user = await getOrCreateUser(clerkId);

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, parsed.data.productId)).limit(1);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const [existing] = await db
    .select()
    .from(cartItemsTable)
    .where(and(eq(cartItemsTable.userId, user.id), eq(cartItemsTable.productId, parsed.data.productId)))
    .limit(1);

  let cartItem;
  if (existing) {
    [cartItem] = await db
      .update(cartItemsTable)
      .set({ quantity: existing.quantity + parsed.data.quantity })
      .where(eq(cartItemsTable.id, existing.id))
      .returning();
  } else {
    [cartItem] = await db
      .insert(cartItemsTable)
      .values({ userId: user.id, productId: parsed.data.productId, quantity: parsed.data.quantity })
      .returning();
  }

  const [row] = await db
    .select({ cartItem: cartItemsTable, product: productsTable, categoryName: categoriesTable.name })
    .from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(cartItemsTable.id, cartItem.id))
    .limit(1);

  res.status(201).json({
    id: row.cartItem.id,
    productId: row.cartItem.productId,
    product: formatProduct(row.product, row.categoryName),
    quantity: row.cartItem.quantity,
    addedAt: row.cartItem.addedAt.toISOString(),
  });
});

router.patch("/cart/items/:id", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = UpdateCartItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateCartItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const user = await getOrCreateUser(clerkId);

  const [existing] = await db
    .select()
    .from(cartItemsTable)
    .where(and(eq(cartItemsTable.id, params.data.id), eq(cartItemsTable.userId, user.id)))
    .limit(1);

  if (!existing) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  const [updated] = await db
    .update(cartItemsTable)
    .set({ quantity: parsed.data.quantity })
    .where(eq(cartItemsTable.id, params.data.id))
    .returning();

  const [row] = await db
    .select({ cartItem: cartItemsTable, product: productsTable, categoryName: categoriesTable.name })
    .from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(cartItemsTable.id, updated.id))
    .limit(1);

  res.json({
    id: row.cartItem.id,
    productId: row.cartItem.productId,
    product: formatProduct(row.product, row.categoryName),
    quantity: row.cartItem.quantity,
    addedAt: row.cartItem.addedAt.toISOString(),
  });
});

router.delete("/cart/items/:id", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = RemoveCartItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const user = await getOrCreateUser(clerkId);

  await db
    .delete(cartItemsTable)
    .where(and(eq(cartItemsTable.id, params.data.id), eq(cartItemsTable.userId, user.id)));

  res.sendStatus(204);
});

router.delete("/cart", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const user = await getOrCreateUser(clerkId);
  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, user.id));
  res.sendStatus(204);
});

export default router;
