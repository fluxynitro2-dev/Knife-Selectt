import { pgTable, text, serial, integer, numeric, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 50 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  balance: numeric("balance", { precision: 10, scale: 2 }).notNull().default("0"),
  isAdmin: boolean("is_admin").notNull().default(false),
  totalOpened: integer("total_opened").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;

export const sessionsTable = pgTable("sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
});

export const casesTable = pgTable("cases", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
});

export const caseItemsTable = pgTable("case_items", {
  id: serial("id").primaryKey(),
  caseId: integer("case_id").notNull().references(() => casesTable.id),
  name: varchar("name", { length: 100 }).notNull(),
  rarity: varchar("rarity", { length: 50 }).notNull(),
  value: numeric("value", { precision: 10, scale: 2 }).notNull(),
  chance: numeric("chance", { precision: 5, scale: 2 }).notNull(),
  imageUrl: text("image_url").notNull(),
  color: varchar("color", { length: 50 }).notNull(),
});

export const dropsTable = pgTable("drops", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  caseId: integer("case_id").notNull().references(() => casesTable.id),
  itemId: integer("item_id").notNull().references(() => caseItemsTable.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const userInventoryTable = pgTable("user_inventory", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  dropId: integer("drop_id").notNull().references(() => dropsTable.id),
  itemId: integer("item_id").notNull().references(() => caseItemsTable.id),
  status: varchar("status", { length: 20 }).notNull().default("available"),
  acquiredAt: timestamp("acquired_at").notNull().defaultNow(),
});

export const withdrawsTable = pgTable("withdraws", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  robloxUsername: text("roblox_username").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const withdrawItemsTable = pgTable("withdraw_items", {
  id: serial("id").primaryKey(),
  withdrawId: integer("withdraw_id").notNull().references(() => withdrawsTable.id),
  inventoryId: integer("inventory_id").notNull().references(() => userInventoryTable.id),
  itemId: integer("item_id").notNull().references(() => caseItemsTable.id),
  itemValue: numeric("item_value", { precision: 10, scale: 2 }).notNull(),
});
