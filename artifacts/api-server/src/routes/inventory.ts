import { Router, type IRouter, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { userInventoryTable, caseItemsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middleware/auth.js";

const router: IRouter = Router();

router.get("/", requireAuth, async (req: Request, res: Response) => {
  const userId = req.user!.id;

  try {
    const items = await db
      .select({
        id: userInventoryTable.id,
        dropId: userInventoryTable.dropId,
        itemId: userInventoryTable.itemId,
        status: userInventoryTable.status,
        acquiredAt: userInventoryTable.acquiredAt,
        itemName: caseItemsTable.name,
        itemRarity: caseItemsTable.rarity,
        itemValue: caseItemsTable.value,
        itemImageUrl: caseItemsTable.imageUrl,
        itemColor: caseItemsTable.color,
      })
      .from(userInventoryTable)
      .innerJoin(caseItemsTable, eq(userInventoryTable.itemId, caseItemsTable.id))
      .where(and(eq(userInventoryTable.userId, userId), eq(userInventoryTable.status, "available")))
      .orderBy(userInventoryTable.acquiredAt);

    return res.json(items.map(i => ({
      id: i.id,
      dropId: i.dropId,
      itemId: i.itemId,
      itemName: i.itemName,
      itemRarity: i.itemRarity,
      itemValue: parseFloat(i.itemValue),
      itemImageUrl: i.itemImageUrl,
      itemColor: i.itemColor,
      status: i.status,
      acquiredAt: i.acquiredAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Get inventory error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
