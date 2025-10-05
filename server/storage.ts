import { eq } from "drizzle-orm";
import { db } from "./db";
import {
  type OwnerUser,
  type InsertOwnerUser,
  type Service,
  type InsertService,
  type Booking,
  type InsertBooking,
  ownerUsers,
  services,
  bookings,
  auditLog,
  type InsertAuditLog,
} from "@shared/schema";

export { db };

export interface IBookingStorage {
  getService(id: string): Promise<Service | undefined>;
  getAllServices(): Promise<Service[]>;
  getActiveServices(): Promise<Service[]>;
  getServicesByCategory(category: string): Promise<Service[]>;
  
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBooking(id: string): Promise<Booking | undefined>;
  getBookingsByDateRange(startDate: Date, endDate: Date): Promise<Booking[]>;
  getBookingsByService(serviceId: string, date: Date): Promise<Booking[]>;
  updateBooking(id: string, updates: Partial<Booking>): Promise<Booking>;
  cancelBooking(id: string): Promise<void>;
  
  getOwnerByEmail(email: string): Promise<OwnerUser | undefined>;
  getOwner(id: string): Promise<OwnerUser | undefined>;
  createOwner(owner: InsertOwnerUser): Promise<OwnerUser>;
  
  logAudit(log: InsertAuditLog): Promise<void>;
}

export class DbStorage implements IBookingStorage {
  async getService(id: string): Promise<Service | undefined> {
    const result = await db.select().from(services).where(eq(services.id, id)).limit(1);
    return result[0];
  }

  async getAllServices(): Promise<Service[]> {
    return await db.select().from(services).orderBy(services.sortOrder);
  }

  async getActiveServices(): Promise<Service[]> {
    return await db.select().from(services).where(eq(services.active, true)).orderBy(services.sortOrder);
  }

  async getServicesByCategory(category: string): Promise<Service[]> {
    return await db.select().from(services).where(eq(services.category, category)).orderBy(services.sortOrder);
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    const result = await db.insert(bookings).values(booking).returning();
    return result[0];
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    const result = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1);
    return result[0];
  }

  async getBookingsByDateRange(startDate: Date, endDate: Date): Promise<Booking[]> {
    const { gte, lte, and } = await import("drizzle-orm");
    return await db
      .select()
      .from(bookings)
      .where(
        and(
          gte(bookings.startTime, startDate),
          lte(bookings.startTime, endDate)
        )
      )
      .orderBy(bookings.startTime);
  }

  async getBookingsByService(serviceId: string, date: Date): Promise<Booking[]> {
    const { gte, lt, and } = await import("drizzle-orm");
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return await db
      .select()
      .from(bookings)
      .where(
        and(
          eq(bookings.serviceId, serviceId),
          gte(bookings.startTime, startOfDay),
          lt(bookings.startTime, endOfDay)
        )
      )
      .orderBy(bookings.startTime);
  }

  async updateBooking(id: string, updates: Partial<Booking>): Promise<Booking> {
    const result = await db
      .update(bookings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning();
    return result[0];
  }

  async cancelBooking(id: string): Promise<void> {
    await db.update(bookings).set({ status: "cancelled", updatedAt: new Date() }).where(eq(bookings.id, id));
  }

  async getOwnerByEmail(email: string): Promise<OwnerUser | undefined> {
    const result = await db.select().from(ownerUsers).where(eq(ownerUsers.email, email)).limit(1);
    return result[0];
  }

  async getOwner(id: string): Promise<OwnerUser | undefined> {
    const result = await db.select().from(ownerUsers).where(eq(ownerUsers.id, id)).limit(1);
    return result[0];
  }

  async createOwner(owner: InsertOwnerUser): Promise<OwnerUser> {
    const result = await db.insert(ownerUsers).values(owner).returning();
    return result[0];
  }

  async logAudit(log: InsertAuditLog): Promise<void> {
    await db.insert(auditLog).values(log);
  }
}

export const storage = new DbStorage();
