import { Router, type IRouter } from "express";
import { eq, ilike, or, gte, lte, desc, asc, sql } from "drizzle-orm";
import { db, productsTable, categoriesTable } from "@workspace/db";
import {
  ListProductsQueryParams,
  GetProductParams,
  GetFeaturedProductsQueryParams,
  GetTrendingProductsQueryParams,
} from "@workspace/api-zod";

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

router.get("/products/featured", async (req, res): Promise<void> => {
  const parsed = GetFeaturedProductsQueryParams.safeParse(req.query);
  const limit = parsed.success && parsed.data.limit ? parsed.data.limit : 12;

  const rows = await db
    .select({ product: productsTable, categoryName: categoriesTable.name })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.featured, true))
    .limit(limit);

  res.json(rows.map((r) => formatProduct(r.product, r.categoryName)));
});

router.get("/products/trending", async (req, res): Promise<void> => {
  const parsed = GetTrendingProductsQueryParams.safeParse(req.query);
  const limit = parsed.success && parsed.data.limit ? parsed.data.limit : 12;

  const rows = await db
    .select({ product: productsTable, categoryName: categoriesTable.name })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .orderBy(desc(productsTable.soldCount), desc(productsTable.rating))
    .limit(limit);

  res.json(rows.map((r) => formatProduct(r.product, r.categoryName)));
});

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { search, category, minPrice, maxPrice, sort, page = 1, limit = 20 } = parsed.data;

  const conditions = [];
  if (search) conditions.push(
    or(
      ilike(productsTable.name, `%${search}%`),
      ilike(sql`coalesce(${productsTable.nameAr}, '')`, `%${search}%`),
      ilike(sql`coalesce(${productsTable.nameFr}, '')`, `%${search}%`),
    )!
  );
  if (minPrice != null) conditions.push(gte(sql`${productsTable.price}::numeric`, minPrice));
  if (maxPrice != null) conditions.push(lte(sql`${productsTable.price}::numeric`, maxPrice));

  let categoryCondition = undefined;
  if (category) {
    const cat = await db
      .select()
      .from(categoriesTable)
      .where(eq(categoriesTable.slug, category))
      .limit(1);
    if (cat[0]) {
      conditions.push(eq(productsTable.categoryId, cat[0].id));
    }
  }

  const whereClause = conditions.length > 0 ? sql.join(conditions, sql` AND `) : undefined;

  let orderClause;
  switch (sort) {
    case "price_asc": orderClause = asc(sql`${productsTable.price}::numeric`); break;
    case "price_desc": orderClause = desc(sql`${productsTable.price}::numeric`); break;
    case "rating": orderClause = desc(productsTable.rating); break;
    case "popular": orderClause = desc(productsTable.soldCount); break;
    default: orderClause = desc(productsTable.createdAt);
  }

  const offset = (page - 1) * limit;

  const [rows, countResult] = await Promise.all([
    db
      .select({ product: productsTable, categoryName: categoriesTable.name })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(whereClause)
      .orderBy(orderClause)
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(productsTable)
      .where(whereClause),
  ]);

  const total = Number(countResult[0]?.count ?? 0);
  res.json({
    products: rows.map((r) => formatProduct(r.product, r.categoryName)),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const params = GetProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select({ product: productsTable, categoryName: categoriesTable.name })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.id, params.data.id))
    .limit(1);

  if (!row) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(formatProduct(row.product, row.categoryName));
});

export default router;
