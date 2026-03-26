import { Router, type IRouter, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { casesTable, caseItemsTable, dropsTable, usersTable, userInventoryTable } from "@workspace/db/schema";
import { eq, sql } from "drizzle-orm";
import { requireAuth } from "../middleware/auth.js";

const router: IRouter = Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    const cases = await db.select().from(casesTable);
    const result = await Promise.all(cases.map(async (c) => {
      const items = await db.select().from(caseItemsTable).where(eq(caseItemsTable.caseId, c.id));
      return {
        id: c.id,
        name: c.name,
        description: c.description,
        imageUrl: c.imageUrl,
        price: parseFloat(c.price),
        items: items.map(item => ({
          id: item.id,
          name: item.name,
          rarity: item.rarity,
          value: parseFloat(item.value),
          chance: parseFloat(item.chance),
          imageUrl: item.imageUrl,
          color: item.color,
        })),
      };
    }));
    return res.json(result);
  } catch (err) {
    req.log.error({ err }, "Get cases error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:caseId/open", requireAuth, async (req: Request, res: Response) => {
  const caseId = parseInt(req.params.caseId);
  const userId = req.user!.id;

  try {
    const [caseData] = await db.select().from(casesTable).where(eq(casesTable.id, caseId));
    if (!caseData) {
      return res.status(404).json({ error: "Case not found" });
    }

    const [userRow] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    const balance = parseFloat(userRow.balance);
    const price = parseFloat(caseData.price);

    if (balance < price) {
      return res.status(400).json({ error: `Insufficient balance. Need ${price} coins, have ${balance} coins.` });
    }

    const items = await db.select().from(caseItemsTable).where(eq(caseItemsTable.caseId, caseId));
    if (items.length === 0) {
      return res.status(400).json({ error: "Case has no items" });
    }

    const totalWeight = items.reduce((sum, item) => sum + parseFloat(item.chance), 0);
    let rand = Math.random() * totalWeight;
    let wonItem = items[items.length - 1];
    for (const item of items) {
      rand -= parseFloat(item.chance);
      if (rand <= 0) {
        wonItem = item;
        break;
      }
    }

    const itemValue = parseFloat(wonItem.value);
    const newBalance = balance - price + itemValue;

    await db.update(usersTable)
      .set({ balance: newBalance.toFixed(2), totalOpened: sql`${usersTable.totalOpened} + 1` })
      .where(eq(usersTable.id, userId));

    const [drop] = await db.insert(dropsTable).values({
      userId,
      caseId,
      itemId: wonItem.id,
    }).returning();

    const [inventoryEntry] = await db.insert(userInventoryTable).values({
      userId,
      dropId: drop.id,
      itemId: wonItem.id,
      status: "available",
    }).returning();

    return res.json({
      item: {
        id: wonItem.id,
        name: wonItem.name,
        rarity: wonItem.rarity,
        value: itemValue,
        chance: parseFloat(wonItem.chance),
        imageUrl: wonItem.imageUrl,
        color: wonItem.color,
      },
      newBalance: parseFloat(newBalance.toFixed(2)),
      dropId: drop.id,
      inventoryId: inventoryEntry.id,
    });
  } catch (err) {
    req.log.error({ err }, "Open case error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
