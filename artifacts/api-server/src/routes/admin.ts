import { Router, type IRouter, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

const router: IRouter = Router();

// Verify admin panel password (secondary panel lock)
router.post("/verify", requireAuth, async (req: Request, res: Response) => {
  if (!req.user?.isAdmin) {
    return res.status(403).json({ error: "Admin access required" });
  }

  const { password } = req.body;
  const adminPanelSecret = process.env.ADMIN_PANEL_SECRET;

  if (!adminPanelSecret) {
    req.log.error("ADMIN_PANEL_SECRET not set");
    return res.status(500).json({ error: "Admin panel not configured" });
  }

  if (password !== adminPanelSecret) {
    return res.status(401).json({ error: "Incorrect admin panel password" });
  }

  return res.json({ success: true });
});

router.get("/users", requireAdmin, async (req: Request, res: Response) => {
  try {
    const users = await db.select().from(usersTable).orderBy(usersTable.createdAt);
    return res.json(users.map(u => ({
      id: u.id,
      username: u.username,
      email: u.email,
      balance: parseFloat(u.balance),
      isAdmin: u.isAdmin,
      totalOpened: u.totalOpened,
      createdAt: u.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Admin get users error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/users/:userId/balance", requireAdmin, async (req: Request, res: Response) => {
  const userId = parseInt(req.params.userId);
  const { amount } = req.body;

  if (amount === undefined || amount === null || typeof amount !== "number") {
    return res.status(400).json({ error: "Amount is required and must be a number" });
  }

  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const newBalance = parseFloat(user.balance) + amount;
    await db.update(usersTable)
      .set({ balance: Math.max(0, newBalance).toFixed(2) })
      .where(eq(usersTable.id, userId));

    return res.json({ success: true, message: `Balance updated. New balance: ${Math.max(0, newBalance).toFixed(2)}` });
  } catch (err) {
    req.log.error({ err }, "Admin add balance error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
