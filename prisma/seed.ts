// prisma/seed.ts
import { PrismaClient, type Gender } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";
import "dotenv/config";
import catalog from "./catalog.json";

// Create a connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Create the adapter
const adapter = new PrismaPg(pool);

// Create Prisma client with adapter
const prisma = new PrismaClient({ adapter });

async function adminSeed() {
  const {
    ADMIN_SEED_USERNAME,
    ADMIN_SEED_PASSWORD,
    ADMIN_SEED_SUPERUSER,
    ADMIN_SEED_SUPERPASSWORD,
  } = process.env;

  if (
    !ADMIN_SEED_USERNAME ||
    !ADMIN_SEED_PASSWORD ||
    !ADMIN_SEED_SUPERUSER ||
    !ADMIN_SEED_SUPERPASSWORD
  ) {
    throw new Error("Admin seed environment variables are not set");
  }

  const accountToCreate = [
    {
      username: ADMIN_SEED_USERNAME,
      password: ADMIN_SEED_PASSWORD,
    },
    {
      username: ADMIN_SEED_SUPERUSER,
      password: ADMIN_SEED_SUPERPASSWORD,
    },
  ];

  for (const account of accountToCreate) {
    const existing = await prisma.admin.findUnique({
      where: { username: account.username },
    });

    if (existing) {
      console.log(`Admin ${account.username} already exists! Skipping`);
      continue;
    }

    await prisma.admin.create({
      data: {
        username: account.username,
        password: await bcrypt.hash(account.password, 10),
      },
    });

    console.log(`Admin ${account.username} created`);
  }
}
async function configSeed() {
  const {
    NEXT_PUBLIC_FACEBOOK_URL,
    NEXT_PUBLIC_INSTAGRAM_URL,
    NEXT_PUBLIC_CONTACT_EMAIL,
    NEXT_PUBLIC_TIKTOK_URL,
  } = process.env;

  if (
    !NEXT_PUBLIC_FACEBOOK_URL ||
    !NEXT_PUBLIC_INSTAGRAM_URL ||
    !NEXT_PUBLIC_CONTACT_EMAIL ||
    !NEXT_PUBLIC_TIKTOK_URL
  ) {
    throw new Error("Config seed environment variables are not set");
  }
  const configsToCreate = [
    {
      key: "FACEBOOK_URL",
      value: NEXT_PUBLIC_FACEBOOK_URL,
    },
    {
      key: "INSTAGRAM_URL",
      value: NEXT_PUBLIC_INSTAGRAM_URL,
    },
    {
      key: "CONTACT_EMAIL",
      value: NEXT_PUBLIC_CONTACT_EMAIL,
    },
    {
      key: "TIKTOK_URL",
      value: NEXT_PUBLIC_TIKTOK_URL,
    },
  ];

  for (const config of configsToCreate) {
    const existing = await prisma.configurations.findUnique({
      where: { key: config.key },
    });

    if (existing) {
      console.log(`Config ${config.key} already exists! Skipping`);
      continue;
    }

    await prisma.configurations.create({
      data: {
        key: config.key,
        value: config.value,
      },
    });

    console.log(`Config ${config.key} created`);
  }
}
async function brandSeed() {
  for (const name of new Set(catalog.map((product) => product.brand))) {
    await prisma.brand.upsert({ where: { name }, create: { name }, update: {} });
  }
}

async function productSeed() {
  let created = 0;
  for (const entry of catalog) {
    // Stable IDs make reruns additive, preserving edited products and sold stock.
    if (await prisma.product.findUnique({ where: { id: entry.id } })) continue;
    const { brand, gallery, source, sourceImages, ...product } = entry;
    // Attribution stays in the fixture, not in customer-facing product fields.
    void source;
    void sourceImages;
    const brandRecord = await prisma.brand.findUniqueOrThrow({ where: { name: brand } });
    const variants = product.sizes.flatMap((size) => product.colors.map((color) => ({
      size, color, stock: product.inStock ? 5 : 0,
    })));
    await prisma.product.create({
      data: {
        ...product,
        gender: product.gender as Gender,
        brandId: brandRecord.id,
        inStock: variants.some((variant) => variant.stock > 0),
        variants: { create: variants },
        images: { create: gallery.map((url, order) => ({ url, order })) },
      },
    });
    created++;
  }
  console.log(`Seeded ${created} products; ${catalog.length - created} already present.`);
}

async function main() {
  console.log("Starting seed...");
  const productsOnly = process.argv.includes("--products-only");
  if (!productsOnly) await adminSeed();
  await brandSeed();
  await productSeed();
  if (!productsOnly) await configSeed();
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
