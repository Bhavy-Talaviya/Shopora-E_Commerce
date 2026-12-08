import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

// Load .env.local or .env before reading process.env
function loadEnvFiles() {
  const envFiles = [".env.local", ".env"];
  for (const fileName of envFiles) {
    const filePath = path.resolve(process.cwd(), fileName);
    if (!fs.existsSync(filePath)) continue;
    const raw = fs.readFileSync(filePath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIndex = trimmed.indexOf("=");
      if (eqIndex === -1) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      const value = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
      if (!(key in process.env)) {
        process.env[key] = value;
      }
    }
  }
}

loadEnvFiles();

import { connectDB } from "../src/lib/mongodb";
import User from "../src/models/User";
import Product from "../src/models/Product";

interface RawProduct {
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  subcategory?: string;
  brand: string;
  images: string[];
  variants?: {
    name: string;
    value: string;
    price?: number;
    stock: number;
    sku?: string;
  }[];
  stock: number;
  isFeatured?: boolean;
  isActive?: boolean;
}

async function seedAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    console.warn(
      "[seed] ADMIN_EMAIL or ADMIN_PASSWORD is not set in environment variables. Skipping admin creation."
    );
    return;
  }

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (existingAdmin) {
    if (existingAdmin.role !== "ADMIN") {
      existingAdmin.role = "ADMIN";
      await existingAdmin.save();
      console.log(`[seed] Updated existing user ${adminEmail} to ADMIN role.`);
    } else {
      console.log(`[seed] Admin user already exists (${adminEmail}).`);
    }
    return;
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 12);
  await User.create({
    name: "Store Admin",
    email: adminEmail,
    password: hashedPassword,
    role: "ADMIN",
    provider: "credentials",
  });

  console.log(`[seed] Created initial admin account: ${adminEmail}`);
}

async function seedProducts() {
  const productJsonPath = path.resolve(process.cwd(), "product.json");
  if (!fs.existsSync(productJsonPath)) {
    console.warn("[seed] No product.json found at project root. Skipping product import.");
    return;
  }

  const rawContent = fs.readFileSync(productJsonPath, "utf8");
  const products: RawProduct[] = JSON.parse(rawContent);

  const slugs = products.map((p) => p.slug.toLowerCase());
  const existingDocs = await Product.find({ slug: { $in: slugs } })
    .select("slug")
    .lean();
  const existingSlugs = new Set(existingDocs.map((d) => String(d.slug)));

  const toCreate = products
    .filter((item) => !existingSlugs.has(item.slug.toLowerCase()))
    .map((item) => ({
      name: item.name,
      slug: item.slug.toLowerCase(),
      description: item.description,
      price: item.price,
      compareAtPrice: item.compareAtPrice,
      category: item.category,
      subcategory: item.subcategory,
      brand: item.brand,
      images: item.images,
      variants: item.variants ?? [],
      stock: item.stock,
      isFeatured: Boolean(item.isFeatured),
      isActive: item.isActive ?? true,
    }));

  if (toCreate.length > 0) {
    await Product.insertMany(toCreate);
  }

  const createdCount = toCreate.length;
  const skippedCount = products.length - createdCount;

  console.log(
    `[seed] Products processed: ${createdCount} created, ${skippedCount} already existed.`
  );
}

async function main() {
  try {
    console.log("[seed] Connecting to MongoDB...");
    await connectDB();
    console.log("[seed] Connected to MongoDB.");

    await seedAdmin();
    await seedProducts();

    console.log("[seed] Seeding completed successfully.");
  } catch (error) {
    console.error("[seed] Error during seeding:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("[seed] Disconnected from MongoDB.");
  }
}

main();
