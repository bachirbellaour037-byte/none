import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { eq, and } from "drizzle-orm";
import { db, cartItemsTable, productsTable, ordersTable, orderItemsTable } from "@workspace/db";
import { CreateOrderBody, GetOrderParams } from "@workspace/api-zod";
import { getOrCreateUser } from "./profile";

const router: IRouter = Router();

function formatOrder(order: typeof ordersTable.$inferSelect, items: typeof orderItemsTable.$inferSelect[]) {
  return {
    id: order.id,
    status: order.status,
    items: items.map((item) => ({
      id: item.id,
      productId: item.productId,
      productName: item.productName,
      productImage: item.productImage,
      price: Number(item.price),
      quantity: item.quantity,
    })),
    total: Number(order.total),
    shippingCost: Number(order.shippingCost),
    shippingCountry: order.shippingCountry,
    shippingAddress: order.shippingAddress,
    trackingNumber: order.trackingNumber,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

router.get("/orders", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const user = await getOrCreateUser(clerkId);
  const orders = await db.select().from(ordersTable).where(eq(ordersTable.userId, user.id));

  const result = await Promise.all(
    orders.map(async (order) => {
      const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
      return formatOrder(order, items);
    })
  );

  res.json(result);
});

router.post("/orders", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const user = await getOrCreateUser(clerkId);

  const cartRows = await db
    .select({ cartItem: cartItemsTable, product: productsTable })
    .from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.userId, user.id));

  if (cartRows.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const shippingCost = 4.99;
  const subtotal = cartRows.reduce((sum, r) => sum + Number(r.product.price) * r.cartItem.quantity, 0);
  const total = subtotal + shippingCost;

  const [order] = await db
    .insert(ordersTable)
    .values({
      userId: user.id,
      status: "pending",
      total: total.toFixed(2),
      shippingCost: shippingCost.toFixed(2),
      shippingCountry: parsed.data.shippingCountry,
      shippingAddress: parsed.data.shippingAddress,
    })
    .returning();

  const orderItems = await db
    .insert(orderItemsTable)
    .values(
      cartRows.map((r) => ({
        orderId: order.id,
        productId: r.product.id,
        productName: r.product.name,
        productImage: r.product.imageUrl,
        price: r.product.price,
        quantity: r.cartItem.quantity,
      }))
    )
    .returning();

  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, user.id));

  res.status(201).json(formatOrder(order, orderItems));
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const user = await getOrCreateUser(clerkId);

  const [order] = await db
    .select()
    .from(ordersTable)
    .where(and(eq(ordersTable.id, params.data.id), eq(ordersTable.userId, user.id)))
    .limit(1);

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));

  res.json(formatOrder(order, items));
});

export default router;
