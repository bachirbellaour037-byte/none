import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { eq, sql, desc, gte } from "drizzle-orm";
import {
  db,
  ordersTable,
  orderItemsTable,
  productsTable,
  usersTable,
  categoriesTable,
} from "@workspace/db";

const router: IRouter = Router();

const VALID_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;
type OrderStatus = typeof VALID_STATUSES[number];

function requireAuth(req: any, res: any): string | null {
  const auth = getAuth(req);
  if (!auth?.userId) {
    res.status(401).json({ error: "Unauthorized" });
    return null;
  }
  return auth.userId;
}

router.get("/admin/stats", async (req, res): Promise<void> => {
  if (!requireAuth(req, res)) return;

  const [ordersCount] = await db.select({ count: sql<number>`count(*)` }).from(ordersTable);
  const [salesSum] = await db.select({ total: sql<number>`coalesce(sum(total::numeric), 0)` }).from(ordersTable);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [newCustomers] = await db
    .select({ count: sql<number>`count(*)` })
    .from(usersTable)
    .where(gte(usersTable.createdAt, thirtyDaysAgo));
  const [productsCount] = await db.select({ count: sql<number>`count(*)` }).from(productsTable);
  const [pendingOrders] = await db
    .select({ count: sql<number>`count(*)` })
    .from(ordersTable)
    .where(eq(ordersTable.status, "pending"));

  res.json({
    totalOrders: Number(ordersCount?.count ?? 0),
    totalSales: Number(salesSum?.total ?? 0),
    newCustomers: Number(newCustomers?.count ?? 0),
    totalProducts: Number(productsCount?.count ?? 0),
    pendingOrders: Number(pendingOrders?.count ?? 0),
  });
});

router.get("/admin/orders", async (req, res): Promise<void> => {
  if (!requireAuth(req, res)) return;

  const rows = await db
    .select({ order: ordersTable, user: usersTable })
    .from(ordersTable)
    .leftJoin(usersTable, eq(ordersTable.userId, usersTable.id))
    .orderBy(desc(ordersTable.createdAt))
    .limit(200);

  const result = await Promise.all(
    rows.map(async ({ order, user }) => {
      const items = await db
        .select()
        .from(orderItemsTable)
        .where(eq(orderItemsTable.orderId, order.id));
      return {
        id: order.id,
        status: order.status,
        total: Number(order.total),
        shippingCost: Number(order.shippingCost),
        shippingCountry: order.shippingCountry,
        shippingAddress: order.shippingAddress,
        trackingNumber: order.trackingNumber,
        createdAt: order.createdAt.toISOString(),
        updatedAt: order.updatedAt.toISOString(),
        customerEmail: user?.email ?? null,
        customerName: user?.name ?? null,
        items: items.map((i) => ({
          id: i.id,
          productName: i.productName,
          productImage: i.productImage,
          price: Number(i.price),
          quantity: i.quantity,
        })),
      };
    })
  );

  res.json(result);
});

router.patch("/admin/orders/:id", async (req, res): Promise<void> => {
  if (!requireAuth(req, res)) return;

  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const { status, trackingNumber } = req.body as { status?: string; trackingNumber?: string };

  if (status !== undefined && !(VALID_STATUSES as readonly string[]).includes(status)) {
    res.status(400).json({ error: "Invalid status" }); return;
  }

  const updates: Record<string, any> = {};
  if (status !== undefined) updates.status = status;
  if (trackingNumber !== undefined) updates.trackingNumber = trackingNumber;

  if (Object.keys(updates).length === 0) { res.status(400).json({ error: "Nothing to update" }); return; }

  const [updated] = await db.update(ordersTable).set(updates).where(eq(ordersTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Order not found" }); return; }

  res.json({ id: updated.id, status: updated.status, trackingNumber: updated.trackingNumber });
});

router.get("/admin/products", async (req, res): Promise<void> => {
  if (!requireAuth(req, res)) return;

  const rows = await db
    .select({ product: productsTable, categoryName: categoriesTable.name })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .orderBy(desc(productsTable.createdAt));

  res.json(rows.map(({ product: p, categoryName }) => ({
    id: p.id,
    name: p.name, nameAr: p.nameAr, nameFr: p.nameFr,
    description: p.description, descriptionAr: p.descriptionAr, descriptionFr: p.descriptionFr,
    price: Number(p.price),
    originalPrice: p.originalPrice != null ? Number(p.originalPrice) : null,
    imageUrl: p.imageUrl,
    categoryId: p.categoryId, categoryName: categoryName ?? null,
    rating: Number(p.rating), reviewCount: p.reviewCount, soldCount: p.soldCount,
    shippingCost: Number(p.shippingCost), freeShipping: p.freeShipping,
    stock: p.stock, featured: p.featured,
    createdAt: p.createdAt.toISOString(),
  })));
});

router.post("/admin/products", async (req, res): Promise<void> => {
  if (!requireAuth(req, res)) return;

  const d = req.body as any;
  if (!d.name || !d.price || !d.imageUrl || !d.categoryId) {
    res.status(400).json({ error: "Missing required fields: name, price, imageUrl, categoryId" }); return;
  }
  const price = parseFloat(d.price);
  if (isNaN(price) || price <= 0) { res.status(400).json({ error: "Invalid price" }); return; }

  const [product] = await db
    .insert(productsTable)
    .values({
      name: String(d.name),
      nameAr: d.nameAr ? String(d.nameAr) : null,
      nameFr: d.nameFr ? String(d.nameFr) : null,
      description: d.description ? String(d.description) : null,
      descriptionAr: d.descriptionAr ? String(d.descriptionAr) : null,
      descriptionFr: d.descriptionFr ? String(d.descriptionFr) : null,
      price: String(price),
      originalPrice: d.originalPrice ? String(parseFloat(d.originalPrice)) : null,
      imageUrl: String(d.imageUrl),
      images: [String(d.imageUrl)],
      categoryId: parseInt(d.categoryId),
      shippingCost: String(parseFloat(d.shippingCost ?? 0) || 0),
      freeShipping: Boolean(d.freeShipping),
      stock: parseInt(d.stock ?? 100) || 100,
      featured: Boolean(d.featured),
    })
    .returning();

  res.status(201).json({ id: product.id, name: product.name });
});

router.patch("/admin/products/:id", async (req, res): Promise<void> => {
  if (!requireAuth(req, res)) return;

  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const d = req.body as any;
  const updates: Record<string, any> = {};

  if (d.name !== undefined) updates.name = String(d.name);
  if (d.nameAr !== undefined) updates.nameAr = d.nameAr ? String(d.nameAr) : null;
  if (d.nameFr !== undefined) updates.nameFr = d.nameFr ? String(d.nameFr) : null;
  if (d.description !== undefined) updates.description = d.description ? String(d.description) : null;
  if (d.descriptionAr !== undefined) updates.descriptionAr = d.descriptionAr ? String(d.descriptionAr) : null;
  if (d.descriptionFr !== undefined) updates.descriptionFr = d.descriptionFr ? String(d.descriptionFr) : null;
  if (d.price !== undefined) updates.price = String(parseFloat(d.price));
  if (d.originalPrice !== undefined) updates.originalPrice = d.originalPrice ? String(parseFloat(d.originalPrice)) : null;
  if (d.imageUrl !== undefined) { updates.imageUrl = String(d.imageUrl); updates.images = [String(d.imageUrl)]; }
  if (d.categoryId !== undefined) updates.categoryId = parseInt(d.categoryId);
  if (d.shippingCost !== undefined) updates.shippingCost = String(parseFloat(d.shippingCost) || 0);
  if (d.freeShipping !== undefined) updates.freeShipping = Boolean(d.freeShipping);
  if (d.stock !== undefined) updates.stock = parseInt(d.stock) || 0;
  if (d.featured !== undefined) updates.featured = Boolean(d.featured);

  if (Object.keys(updates).length === 0) { res.status(400).json({ error: "Nothing to update" }); return; }

  const [updated] = await db.update(productsTable).set(updates).where(eq(productsTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Product not found" }); return; }

  res.json({ id: updated.id, name: updated.name });
});

router.delete("/admin/products/:id", async (req, res): Promise<void> => {
  if (!requireAuth(req, res)) return;

  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  await db.delete(productsTable).where(eq(productsTable.id, id));
  res.status(204).end();
});

router.get("/admin/customers", async (req, res): Promise<void> => {
  if (!requireAuth(req, res)) return;

  const customers = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt)).limit(100);
  res.json(customers.map((u) => ({
    id: u.id, email: u.email, name: u.name,
    preferredCurrency: u.preferredCurrency, preferredLanguage: u.preferredLanguage,
    shippingCountry: u.shippingCountry,
    createdAt: u.createdAt.toISOString(),
  })));
});

export default router;
