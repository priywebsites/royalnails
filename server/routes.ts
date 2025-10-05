import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import session from "express-session";
import bcrypt from "bcryptjs";
import { insertBookingSchema, type Service, type Booking } from "@shared/schema";
import { z } from "zod";
import { fromZonedTime, toZonedTime, formatInTimeZone } from "date-fns-tz";
import { addMinutes } from "date-fns";

declare module "express-session" {
  interface SessionData {
    ownerId: string;
  }
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.ownerId) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "gentle-nails-secret-key-change-in-production",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 * 7,
      },
    })
  );

  app.get("/api/services", async (req, res) => {
    try {
      const category = req.query.category as string | undefined;
      let services: Service[];
      
      if (category) {
        services = await storage.getServicesByCategory(category);
      } else {
        services = await storage.getActiveServices();
      }
      
      res.json(services);
    } catch (error) {
      console.error("Error fetching services:", error);
      res.status(500).json({ message: "Failed to fetch services" });
    }
  });

  app.get("/api/services/:id", async (req, res) => {
    try {
      const service = await storage.getService(req.params.id);
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      res.json(service);
    } catch (error) {
      console.error("Error fetching service:", error);
      res.status(500).json({ message: "Failed to fetch service" });
    }
  });

  app.get("/api/services/:id/available-slots", async (req, res) => {
    try {
      const { id } = req.params;
      const { date } = req.query;
      
      if (!date || typeof date !== "string") {
        return res.status(400).json({ message: "Date parameter is required" });
      }

      const service = await storage.getService(id);
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }

      if (service.featured) {
        return res.status(400).json({ message: "Featured services require phone booking" });
      }

      const timezone = "America/Winnipeg";
      
      const dateString = `${date}T00:00:00`;
      const winnipegMidnight = new Date(dateString);
      
      const existingBookings = await storage.getBookingsByService(id, new Date(date));
      
      const businessHours = {
        0: { start: 11, end: 16 },
        1: { start: 10, end: 18 },
        2: { start: 10, end: 18 },
        3: { start: 10, end: 18 },
        4: { start: 10, end: 18 },
        5: { start: 10, end: 18 },
        6: { start: 9.5, end: 17.5 },
      };

      const dayOfWeek = new Date(`${date}T12:00:00`).getDay();
      const hours = businessHours[dayOfWeek as keyof typeof businessHours];
      
      const slots = [];
      const slotDuration = service.durationMinutes;
      const startMinutes = hours.start * 60;
      const endMinutes = hours.end * 60;
      
      const now = new Date();
      
      for (let minutes = startMinutes; minutes < endMinutes; minutes += slotDuration) {
        const slotHour = Math.floor(minutes / 60);
        const slotMinute = minutes % 60;
        
        const winnipegSlotTime = new Date(winnipegMidnight);
        winnipegSlotTime.setHours(slotHour, slotMinute, 0, 0);
        
        const slotStartUTC = fromZonedTime(winnipegSlotTime, timezone);
        const slotEndUTC = addMinutes(slotStartUTC, slotDuration);
        
        const isBooked = existingBookings.some((booking) => {
          if (booking.status === "cancelled") return false;
          const bookingStart = new Date(booking.startTime);
          const bookingEnd = new Date(booking.endTime);
          return (
            (slotStartUTC >= bookingStart && slotStartUTC < bookingEnd) ||
            (slotEndUTC > bookingStart && slotEndUTC <= bookingEnd) ||
            (slotStartUTC <= bookingStart && slotEndUTC >= bookingEnd)
          );
        });
        
        if (!isBooked && slotStartUTC > now) {
          slots.push({
            start: slotStartUTC.toISOString(),
            end: slotEndUTC.toISOString(),
          });
        }
      }
      
      res.json(slots);
    } catch (error) {
      console.error("Error fetching available slots:", error);
      res.status(500).json({ message: "Failed to fetch available slots" });
    }
  });

  app.post("/api/bookings", async (req, res) => {
    try {
      const validatedData = insertBookingSchema.parse(req.body);
      
      const service = await storage.getService(validatedData.serviceId);
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }

      if (service.featured) {
        return res.status(400).json({ message: "Featured services require phone booking" });
      }

      const startTime = new Date(validatedData.startTime);
      const endTime = new Date(startTime);
      endTime.setMinutes(endTime.getMinutes() + service.durationMinutes);

      if (startTime <= new Date()) {
        return res.status(400).json({ message: "Cannot book in the past" });
      }

      const existingBookings = await storage.getBookingsByService(
        validatedData.serviceId,
        startTime
      );

      const isSlotTaken = existingBookings.some((booking) => {
        if (booking.status === "cancelled") return false;
        const bookingStart = new Date(booking.startTime);
        const bookingEnd = new Date(booking.endTime);
        return (
          (startTime >= bookingStart && startTime < bookingEnd) ||
          (endTime > bookingStart && endTime <= bookingEnd)
        );
      });

      if (isSlotTaken) {
        return res.status(409).json({ message: "This time slot is no longer available" });
      }

      const booking = await storage.createBooking({
        ...validatedData,
        endTime,
        timezone: "America/Winnipeg",
      });

      res.status(201).json(booking);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error creating booking:", error);
      res.status(500).json({ message: "Failed to create booking" });
    }
  });

  app.post("/api/owner/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password required" });
      }

      const owner = await storage.getOwnerByEmail(email);
      if (!owner) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const valid = await bcrypt.compare(password, owner.password);
      if (!valid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.ownerId = owner.id;
      
      res.json({ 
        id: owner.id, 
        email: owner.email, 
        name: owner.name 
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/owner/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/owner/me", requireAuth, async (req, res) => {
    try {
      const owner = await storage.getOwner(req.session.ownerId!);
      if (!owner) {
        return res.status(404).json({ message: "Owner not found" });
      }
      res.json({ 
        id: owner.id, 
        email: owner.email, 
        name: owner.name 
      });
    } catch (error) {
      console.error("Error fetching owner:", error);
      res.status(500).json({ message: "Failed to fetch owner" });
    }
  });

  app.get("/api/owner/bookings", requireAuth, async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      
      let start: Date, end: Date;
      
      if (startDate && typeof startDate === "string") {
        start = new Date(startDate);
      } else {
        start = new Date();
        start.setHours(0, 0, 0, 0);
      }
      
      if (endDate && typeof endDate === "string") {
        end = new Date(endDate);
      } else {
        end = new Date(start);
        end.setMonth(end.getMonth() + 1);
      }
      
      const bookings = await storage.getBookingsByDateRange(start, end);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.patch("/api/owner/bookings/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { status, startTime, notes } = req.body;
      
      const booking = await storage.getBooking(id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      const updates: Partial<Booking> = {};
      
      if (status) {
        updates.status = status;
      }
      
      if (startTime) {
        const service = await storage.getService(booking.serviceId);
        if (!service) {
          return res.status(404).json({ message: "Service not found" });
        }
        
        const newStart = new Date(startTime);
        const newEnd = new Date(newStart);
        newEnd.setMinutes(newEnd.getMinutes() + service.durationMinutes);
        
        updates.startTime = newStart;
        updates.endTime = newEnd;
      }
      
      if (notes !== undefined) {
        updates.notes = notes;
      }

      const updatedBooking = await storage.updateBooking(id, updates);
      
      await storage.logAudit({
        ownerUserId: req.session.ownerId!,
        action: status === "cancelled" ? "cancel_booking" : "update_booking",
        entityType: "booking",
        entityId: id,
        details: JSON.stringify(updates),
      });
      
      res.json(updatedBooking);
    } catch (error) {
      console.error("Error updating booking:", error);
      res.status(500).json({ message: "Failed to update booking" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
