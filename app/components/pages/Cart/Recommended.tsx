"use client";
import { useProducts } from "@/lib/products/hooks";
import { effectivePrice } from "@/lib/pricing";
import { easeOut, fadeUp, stagger, viewportOnce } from "@/lib/motion";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { useCart } from "../../shared/CartProvider";

/** Reuses the cached product list; hides itself until there is something to show. */
const Recommended = () => {
  const { data: products = [] } = useProducts();
  const { items } = useCart();
  const reduceMotion = useReducedMotion();

  const picks = useMemo(() => {
    const inCart = new Set(items.map((i) => i.id));
    return products
      .filter((p) => p.inStock && !inCart.has(p.id))
      .sort((a, b) => Number(b.featured) - Number(a.featured))
      .slice(0, 4);
  }, [products, items]);

  if (picks.length === 0) return null;

  return (
    <section className='mt-20' aria-labelledby='cart-recs'>
      <h2
        id='cart-recs'
        className='mb-5 text-2xl font-bold tracking-[-0.03em]'
      >
        You might also like
      </h2>
      <motion.div
        variants={stagger(0.08)}
        initial={reduceMotion ? "show" : "hidden"}
        whileInView='show'
        viewport={viewportOnce}
        className='grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4'
      >
        {picks.map((p) => (
          <motion.div key={p.id} variants={fadeUp}>
            <motion.div
              whileHover={reduceMotion ? undefined : { y: -6 }}
              transition={{ duration: 0.5, ease: easeOut }}
            >
              <Link
                href={`/product/${p.id}`}
                className='group block overflow-hidden rounded-xl border border-border/60 bg-card transition-colors duration-300 hover:border-primary/50'
              >
                <div className='aspect-square overflow-hidden bg-secondary/30'>
                  <Image
                    src={p.image || "/placeholder.svg"}
                    alt={p.name}
                    width={300}
                    height={300}
                    className='h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.08] motion-reduce:transition-none motion-reduce:group-hover:scale-100'
                  />
                </div>
                <div className='p-3.5'>
                  <p className='truncate text-[15px] font-semibold'>{p.name}</p>
                  <p className='mb-2 mt-0.5 text-[13px] text-muted-foreground'>
                    {p.brand.name}
                  </p>
                  <p className='font-bold tabular-nums text-primary'>
                    ₱{effectivePrice(p).toLocaleString("en-US")}
                  </p>
                </div>
              </Link>
            </motion.div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
};

export default Recommended;
