import { Router, type IRouter, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { dropsTable, usersTable, casesTable, caseItemsTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req: Request, res: Response) => {
  const limit = Math.min(parseInt(req.query.limit as string) || 20, 50);

  try {
    const drops = await db.select({
      id: dropsTable.id,
      createdAt: dropsTable.createdAt,
      userId: dropsTable.userId,
      username: usersTable.username,
      caseName: casesTable.name,
      itemName: caseItemsTable.name,
      itemRarity: caseItemsTable.rarity,
      itemValue: caseItemsTable.value,
      itemImageUrl: caseItemsTable.imageUrl,
      itemColor: caseItemsTable.color,
    })
    .from(dropsTable)
    .leftJoin(usersTable, eq(dropsTable.userId, usersTable.id))
    .leftJoin(casesTable, eq(dropsTable.caseId, casesTable.id))
    .leftJoin(caseItemsTable, eq(dropsTable.itemId, caseItemsTable.id))
    .orderBy(desc(dropsTable.createdAt))
    .limit(limit);

    return res.json(drops.map(d => ({
      id: d.id,
      username: d.username || "Unknown",
      itemName: d.itemName || "Unknown Item",
      itemRarity: d.itemRarity || "common",
      itemValue: parseFloat(d.itemValue || "0"),
      itemImageUrl: d.itemImageUrl || "",
      itemColor: d.itemColor || "gray",
      caseName: d.caseName || "Unknown Case",
      createdAt: d.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Get drops error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
