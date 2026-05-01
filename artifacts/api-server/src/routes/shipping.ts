import { Router, type IRouter } from "express";
import { EstimateShippingQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

const SHIPPING_RATES: Record<string, { cost: number; days: number; method: string; freeThreshold: number | null }> = {
  US: { cost: 2.99, days: 7, method: "Standard Air", freeThreshold: 29 },
  GB: { cost: 3.99, days: 10, method: "Standard Air", freeThreshold: 35 },
  DE: { cost: 3.49, days: 10, method: "Standard Air", freeThreshold: 30 },
  FR: { cost: 3.49, days: 10, method: "Standard Air", freeThreshold: 30 },
  SA: { cost: 4.99, days: 12, method: "Standard Air", freeThreshold: 40 },
  AE: { cost: 4.99, days: 12, method: "Standard Air", freeThreshold: 40 },
  DZ: { cost: 5.99, days: 15, method: "Standard Sea", freeThreshold: 50 },
  MA: { cost: 5.49, days: 14, method: "Standard Sea", freeThreshold: 45 },
  EG: { cost: 5.99, days: 15, method: "Standard Sea", freeThreshold: 50 },
  TR: { cost: 4.49, days: 12, method: "Standard Air", freeThreshold: 35 },
  IN: { cost: 3.99, days: 10, method: "Standard Air", freeThreshold: 30 },
  AU: { cost: 5.99, days: 14, method: "Standard Air", freeThreshold: 50 },
  CA: { cost: 3.49, days: 8, method: "Standard Air", freeThreshold: 30 },
  BR: { cost: 6.99, days: 18, method: "Standard Sea", freeThreshold: 60 },
};

router.get("/shipping/estimate", async (req, res): Promise<void> => {
  const parsed = EstimateShippingQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { country } = parsed.data;
  const rate = SHIPPING_RATES[country.toUpperCase()] ?? {
    cost: 6.99,
    days: 20,
    method: "Standard International",
    freeThreshold: 60,
  };

  res.json({
    country,
    cost: rate.cost,
    currency: "USD",
    estimatedDays: rate.days,
    method: rate.method,
    freeShippingThreshold: rate.freeThreshold,
  });
});

export default router;
