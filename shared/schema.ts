import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export const bookingStatusEnum = pgEnum("booking_status", ["pending", "confirmed", "cancelled", "completed"]);
export const serviceCategoryEnum = pgEnum("service_category", [
  "featured",
  "mani-pedi",
  "nail-extension",
  "additional",
  "waxing"
]);

export const ownerUsers = pgTable("owner_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const services = pgTable("services", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: serviceCategoryEnum("category").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  priceFrom: integer("price_from").notNull(),
  description: text("description"),
  featured: boolean("featured").notNull().default(false),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  serviceId: varchar("service_id").notNull().references(() => services.id),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  startTime: timestamp("start_time", { withTimezone: true }).notNull(),
  endTime: timestamp("end_time", { withTimezone: true }).notNull(),
  timezone: text("timezone").notNull().default("America/Winnipeg"),
  status: bookingStatusEnum("status").notNull().default("confirmed"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const auditLog = pgTable("audit_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ownerUserId: varchar("owner_user_id").references(() => ownerUsers.id),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: varchar("entity_id").notNull(),
  details: text("details"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertOwnerUserSchema = createInsertSchema(ownerUsers).omit({ id: true, createdAt: true });
export const selectOwnerUserSchema = createSelectSchema(ownerUsers);

export const insertServiceSchema = createInsertSchema(services).omit({ id: true });
export const selectServiceSchema = createSelectSchema(services);

export const insertBookingSchema = createInsertSchema(bookings).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
}).extend({
  customerPhone: z.string().regex(/^\+?1?\s?\(?[2-9]\d{2}\)?[\s.-]?\d{3}[\s.-]?\d{4}$/, {
    message: "Please enter a valid phone number"
  }),
  customerName: z.string().min(2, "Name must be at least 2 characters"),
});

export const selectBookingSchema = createSelectSchema(bookings);

export const insertAuditLogSchema = createInsertSchema(auditLog).omit({ id: true, createdAt: true });

export type OwnerUser = typeof ownerUsers.$inferSelect;
export type InsertOwnerUser = z.infer<typeof insertOwnerUserSchema>;

export type Service = typeof services.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;

export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;

export type AuditLog = typeof auditLog.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
