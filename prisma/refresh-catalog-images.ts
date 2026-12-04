import "dotenv/config";
import { access } from "node:fs/promises";
import { resolve } from "node:path";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import catalog from "./catalog.json";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  // Validate the complete asset set before changing any database references.
  for (const product of catalog) {
    for (const url of new Set([product.image, ...product.gallery])) {
      if (!url.startsWith("/products/seed/") || !url.endsWith(".png")) {
        throw new Error(`Expected a transparent seed PNG: ${url}`);
      }
      await access(resolve("public", `.${url}`));
    }
  }

  let covers = 0;
  let galleryImages = 0;
  await prisma.$transaction(async (tx) => {
    for (const product of catalog) {
      const cover = await tx.product.updateMany({
        where: { id: product.id, image: product.image.replace(/\.png$/, ".jpg") },
        data: { image: product.image },
      });
      covers += cover.count;
      for (const url of product.gallery) {
        const gallery = await tx.productImage.updateMany({
          where: { productId: product.id, url: url.replace(/\.png$/, ".jpg") },
          data: { url },
        });
        galleryImages += gallery.count;
      }
    }
  }, { timeout: 60000 });
  console.log(`Updated ${covers} covers and ${galleryImages} gallery images. Stock, prices and custom images preserved.`);
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
