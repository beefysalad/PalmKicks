"use client";
import { motion } from "framer-motion";
import { ArrowRight, LayoutGrid } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useLatestProducts } from "@/lib/products/hooks";
import { cn } from "@/lib/utils";
import { easeOut, fadeUp, spring, viewportOnce } from "@/lib/motion";
import BrandLogo from "../../shared/BrandLogo";
import ProductCard from "../Shop/ProductCard";

const Collections = () => {
  const { data: latestProducts = [], isLoading: isLoadingLatest } =
    useLatestProducts();
  const [activeBrand, setActiveBrand] = useState<string | null>(null);

  const brandNames = useMemo(
    () => Array.from(new Set(latestProducts.map((p) => p.brand.name))),
    [latestProducts]
  );

  const tabs: { id: string | null; label: string }[] = [
    { id: null, label: "All" },
    ...brandNames.map((name) => ({ id: name, label: name })),
  ];

  return (
    <section id='collection' className='py-12 md:py-20'>
      <div className='mx-auto w-full max-w-[1360px] px-4'>
        <div className='mb-9 flex flex-wrap items-end justify-between gap-6'>
          <motion.div
            variants={fadeUp}
            initial='hidden'
            whileInView='show'
            viewport={viewportOnce}
          >
            <h2 className='text-3xl font-bold tracking-tight md:text-5xl'>
              Latest Collection
            </h2>
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={viewportOnce}
              transition={{ duration: 0.8, delay: 0.2, ease: easeOut }}
              className='my-3.5 h-[3px] w-[72px] origin-left rounded-full bg-primary'
            />
            <p className='text-muted-foreground'>
              Browse our curated selection of premium sneakers
            </p>
          </motion.div>

          {brandNames.length > 1 && (
            <motion.div
              variants={fadeUp}
              initial='hidden'
              whileInView='show'
              viewport={viewportOnce}
              role='tablist'
              aria-label='Filter by brand'
              className='flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-border bg-card/60 p-1 [scrollbar-width:none]'
            >
              {tabs.map((tab) => {
                const active = activeBrand === tab.id;
                return (
                  <button
                    key={tab.label}
                    role='tab'
                    aria-selected={active}
                    onClick={() => setActiveBrand(tab.id)}
                    className={cn(
                      "relative flex h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors duration-300",
                      active
                        ? "text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId='brand-pill'
                        transition={spring}
                        className='absolute inset-0 rounded-xl bg-primary'
                      />
                    )}
                    <span className='relative z-10 flex items-center gap-2'>
                      {tab.id === null ? (
                        <LayoutGrid className='h-[18px] w-[18px]' />
                      ) : (
                        <BrandLogo name={tab.id} className='h-5 w-5 text-[11px]' />
                      )}
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </div>

        {isLoadingLatest ? (
          <div className='py-12 text-center text-muted-foreground'>
            Loading latest products...
          </div>
        ) : latestProducts.length > 0 ? (
          <div className='grid gap-5 sm:grid-cols-2 lg:grid-cols-4'>
            {latestProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                fill
                dimmed={activeBrand !== null && product.brand.name !== activeBrand}
                className={cn(
                  index === 0 && "sm:col-span-2 lg:row-span-2",
                  // On a full 6-product drop the last card widens so the CTA tile closes the grid.
                  index === 5 && latestProducts.length === 6 && "lg:col-span-2"
                )}
              />
            ))}
            <motion.div
              variants={fadeUp}
              initial='hidden'
              whileInView='show'
              viewport={viewportOnce}
              className='sm:col-span-2'
            >
              <motion.div whileHover='hover' initial='rest' className='h-full'>
                <Link
                  href='/shop'
                  className='group flex h-full min-h-[220px] flex-col justify-between overflow-hidden rounded-xl border border-primary/35 bg-gradient-to-br from-primary/25 via-background to-background p-8 transition-shadow duration-500 hover:shadow-2xl hover:shadow-primary/20'
                >
                  <span className='text-3xl font-bold leading-[1.05] tracking-tight md:text-4xl'>
                    See the
                    <br />
                    full drop
                  </span>
                  <span className='flex items-center justify-between gap-4'>
                    <span className='text-muted-foreground'>View All Products</span>
                    <motion.span
                      variants={{
                        rest: { x: 0, rotate: 0, scale: 1 },
                        hover: { x: 10, rotate: -45, scale: 1.1 },
                      }}
                      transition={spring}
                      className='flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground'
                    >
                      <ArrowRight className='h-6 w-6' />
                    </motion.span>
                  </span>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        ) : (
          <div className='py-12 text-center text-muted-foreground'>
            No products available
          </div>
        )}
      </div>
    </section>
  );
};

export default Collections;
