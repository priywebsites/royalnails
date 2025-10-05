import { db } from "./db";
import { services, ownerUsers } from "@shared/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

const servicesList = [
  {
    name: "Booking for 2 or more at the same time",
    category: "featured" as const,
    durationMinutes: 5,
    priceFrom: 0,
    description: "Free booking for groups of 2 or more",
    featured: true,
    sortOrder: 1,
  },
  {
    name: "Regular Manicure",
    category: "mani-pedi" as const,
    durationMinutes: 30,
    priceFrom: 2500,
    description: "Professional manicure service",
    featured: false,
    sortOrder: 10,
  },
  {
    name: "Shellac Manicure",
    category: "mani-pedi" as const,
    durationMinutes: 20,
    priceFrom: 3500,
    description: "Long-lasting shellac manicure",
    featured: false,
    sortOrder: 11,
  },
  {
    name: "Sugar Pedicure",
    category: "mani-pedi" as const,
    durationMinutes: 25,
    priceFrom: 3700,
    description: "Relaxing sugar pedicure",
    featured: false,
    sortOrder: 12,
  },
  {
    name: "Shellac Pedicure",
    category: "mani-pedi" as const,
    durationMinutes: 20,
    priceFrom: 4500,
    description: "Long-lasting shellac pedicure",
    featured: false,
    sortOrder: 13,
  },
  {
    name: "Regular Manicure + Pedicure",
    category: "mani-pedi" as const,
    durationMinutes: 60,
    priceFrom: 4800,
    description: "Complete mani-pedi combo",
    featured: false,
    sortOrder: 14,
  },
  {
    name: "Shellac Manicure + Pedicure",
    category: "mani-pedi" as const,
    durationMinutes: 45,
    priceFrom: 8000,
    description: "Shellac mani-pedi combo",
    featured: false,
    sortOrder: 15,
  },
  {
    name: "Dip Powder Nails — New Set",
    category: "nail-extension" as const,
    durationMinutes: 30,
    priceFrom: 5500,
    description: "New dip powder nail set",
    featured: false,
    sortOrder: 20,
  },
  {
    name: "Acrylic Nails — Full Set",
    category: "nail-extension" as const,
    durationMinutes: 45,
    priceFrom: 5500,
    description: "Full set of acrylic nails",
    featured: false,
    sortOrder: 21,
  },
  {
    name: "Acrylic Nails — Fill",
    category: "nail-extension" as const,
    durationMinutes: 30,
    priceFrom: 5000,
    description: "Acrylic nail fill",
    featured: false,
    sortOrder: 22,
  },
  {
    name: "Gel Fill",
    category: "nail-extension" as const,
    durationMinutes: 30,
    priceFrom: 6000,
    description: "Gel nail fill",
    featured: false,
    sortOrder: 23,
  },
  {
    name: "Shellac Removal",
    category: "additional" as const,
    durationMinutes: 5,
    priceFrom: 1200,
    description: "Professional shellac removal",
    featured: false,
    sortOrder: 30,
  },
  {
    name: "Hand Nail Cut",
    category: "additional" as const,
    durationMinutes: 10,
    priceFrom: 1200,
    description: "Hand nail cutting service",
    featured: false,
    sortOrder: 31,
  },
  {
    name: "Designs",
    category: "additional" as const,
    durationMinutes: 5,
    priceFrom: 700,
    description: "Custom nail designs",
    featured: false,
    sortOrder: 32,
  },
  {
    name: "French Nails",
    category: "additional" as const,
    durationMinutes: 15,
    priceFrom: 1000,
    description: "Classic French nail style",
    featured: false,
    sortOrder: 33,
  },
  {
    name: "Brazilian Waxing",
    category: "waxing" as const,
    durationMinutes: 30,
    priceFrom: 5500,
    description: "Professional Brazilian waxing",
    featured: false,
    sortOrder: 40,
  },
  {
    name: "Bikini Waxing",
    category: "waxing" as const,
    durationMinutes: 10,
    priceFrom: 3500,
    description: "Bikini area waxing",
    featured: false,
    sortOrder: 41,
  },
  {
    name: "Full Leg Waxing",
    category: "waxing" as const,
    durationMinutes: 10,
    priceFrom: 5500,
    description: "Complete leg waxing service",
    featured: false,
    sortOrder: 42,
  },
  {
    name: "Half Leg Wax",
    category: "waxing" as const,
    durationMinutes: 10,
    priceFrom: 3500,
    description: "Half leg waxing",
    featured: false,
    sortOrder: 43,
  },
  {
    name: "Underarm Waxing",
    category: "waxing" as const,
    durationMinutes: 15,
    priceFrom: 2500,
    description: "Underarm waxing service",
    featured: false,
    sortOrder: 44,
  },
  {
    name: "Full Face Wax",
    category: "waxing" as const,
    durationMinutes: 10,
    priceFrom: 4000,
    description: "Complete facial waxing",
    featured: false,
    sortOrder: 45,
  },
  {
    name: "Chin Wax",
    category: "waxing" as const,
    durationMinutes: 5,
    priceFrom: 1300,
    description: "Chin area waxing",
    featured: false,
    sortOrder: 46,
  },
  {
    name: "Upper Lip Waxing",
    category: "waxing" as const,
    durationMinutes: 5,
    priceFrom: 1000,
    description: "Upper lip waxing",
    featured: false,
    sortOrder: 47,
  },
  {
    name: "Eyebrows",
    category: "waxing" as const,
    durationMinutes: 5,
    priceFrom: 1300,
    description: "Eyebrow shaping and waxing",
    featured: false,
    sortOrder: 48,
  },
  {
    name: "Full Arm Waxing",
    category: "waxing" as const,
    durationMinutes: 10,
    priceFrom: 4500,
    description: "Full arm waxing service",
    featured: false,
    sortOrder: 49,
  },
  {
    name: "Half Arm",
    category: "waxing" as const,
    durationMinutes: 10,
    priceFrom: 3000,
    description: "Half arm waxing",
    featured: false,
    sortOrder: 50,
  },
];

export async function seedServices() {
  console.log("Seeding services...");
  
  const existingServices = await db.select().from(services).limit(1);
  
  if (existingServices.length > 0) {
    console.log("Services already seeded, skipping...");
    return;
  }

  await db.insert(services).values(servicesList);
  console.log(`Seeded ${servicesList.length} services`);
}

export async function createDefaultOwner() {
  console.log("Creating default owner account...");
  
  const existingOwner = await db
    .select()
    .from(ownerUsers)
    .where(eq(ownerUsers.email, "owner@gentlenails.com"))
    .limit(1);

  if (existingOwner.length > 0) {
    console.log("Owner account already exists, skipping...");
    return;
  }

  const hashedPassword = await bcrypt.hash("admin123", 10);
  
  await db.insert(ownerUsers).values({
    email: "owner@gentlenails.com",
    password: hashedPassword,
    name: "Gentle Nails Owner",
  });
  
  console.log("Default owner created: owner@gentlenails.com / password: admin123");
}

async function seed() {
  try {
    await seedServices();
    await createDefaultOwner();
    console.log("Database seeding completed successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seed();
}
