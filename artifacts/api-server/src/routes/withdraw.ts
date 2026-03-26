import { Router, type IRouter, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { withdrawsTable, withdrawItemsTable, userInventoryTable, caseItemsTable } from "@workspace/db/schema";
import { eq, inArray } from "drizzle-orm";
import { requireAuth } from "../middleware/auth.js";

const router: IRouter = Router();

async function sendDiscordWebhook(data: {
  username: string;
  robloxUsername: string;
  knives: Array<{ name: string; rarity: string; value: number }>;
  totalValue: number;
  userId: number;
}) {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) return;

  const knifeList = data.knives.map(k => `• ${k.name} (${k.rarity}) - ${k.value} coins`).join("\n");

  const embed = {
    title: "🔪 New Knife Withdrawal Request",
    color: 0x22C55E,
    fields: [
      { name: "🎮 Site Username", value: data.username, inline: true },
      { name: "🟢 Roblox Username", value: data.robloxUsername, inline: true },
      { name: "🔪 Knives Selected", value: `${data.knives.length} knife(s)`, inline: true },
      { name: "💎 Total Value", value: `**${data.totalValue.toFixed(2)} coins**`, inline: true },
      { name: "👤 User ID", value: `#${data.userId}`, inline: true },
      { name: "📋 Items", value: knifeList || "None", inline: false },
    ],
    timestamp: new Date().toISOString(),
    footer: { text: "KnifeCase Withdrawal System" },
  };

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ embeds: [embed] }),
    });
  } catch (err) {
  }
}

router.post("/", requireAuth, async (req: Request, res: Response) => {
  const { inventoryIds, robloxUsername } = req.body;
  const userId = req.user!.id;
  const username = req.user!.username;

  if (!inventoryIds || !Array.isArray(inventoryIds) || inventoryIds.length === 0) {
    return res.status(400).json({ error: "Please select at least one knife to withdraw" });
  }

  if (!robloxUsername || !robloxUsername.trim()) {
    return res.status(400).json({ error: "Roblox username is required" });
  }

  try {
    const inventoryItems = await db
      .select({
        inv: userInventoryTable,
        item: caseItemsTable,
      })
      .from(userInventoryTable)
      .innerJoin(caseItemsTable, eq(userInventoryTable.itemId, caseItemsTable.id))
      .where(
        inArray(userInventoryTable.id, inventoryIds)
      );

    const unavailable = inventoryItems.filter(
      i => i.inv.userId !== userId || i.inv.status !== "available"
    );
    if (unavailable.length > 0) {
      return res.status(400).json({ error: "One or more selected knives are not available for withdrawal" });
    }

    if (inventoryItems.length !== inventoryIds.length) {
      return res.status(400).json({ error: "One or more selected knives were not found" });
    }

    const totalValue = inventoryItems.reduce((sum, i) => sum + parseFloat(i.item.value), 0);

    const [withdraw] = await db.insert(withdrawsTable).values({
      userId,
      robloxUsername: robloxUsername.trim(),
      status: "pending",
    }).returning({ id: withdrawsTable.id });

    await db.insert(withdrawItemsTable).values(
      inventoryItems.map(i => ({
        withdrawId: withdraw.id,
        inventoryId: i.inv.id,
        itemId: i.item.id,
        itemValue: i.item.value,
      }))
    );

    await db
      .update(userInventoryTable)
      .set({ status: "withdrawn" })
      .where(inArray(userInventoryTable.id, inventoryIds));

    await sendDiscordWebhook({
      username,
      robloxUsername: robloxUsername.trim(),
      knives: inventoryItems.map(i => ({
        name: i.item.name,
        rarity: i.item.rarity,
        value: parseFloat(i.item.value),
      })),
      totalValue,
      userId,
    });

    return res.json({ success: true, message: `Withdrawal request submitted! We'll send your ${inventoryItems.length} knife(s) soon.` });
  } catch (err) {
    req.log.error({ err }, "Withdraw error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
