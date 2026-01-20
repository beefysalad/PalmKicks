"use client";
import { Product } from "@/app/shared/types/product";
import { isOnSale } from "@/lib/pricing";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { easeOut, spring } from "@/lib/motion";
import BrandLogo from "../../shared/BrandLogo";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface ProductCardProps {
  product: Product;
  index: number;
  /** Image area grows to fill the card height (bento layouts). */
  fill?: boolean;
  /** Fades the card back, e.g. when another brand filter is active. */
  dimmed?: boolean;
  /** Show the whole product photo (transparent cut-outs) instead of cropping. */
  contain?: boolean;
  className?: string;
}

const lift: Variants = {
  rest: { y: 0 },
  hover: { y: -8, transition: spring },
};
const zoom: Variants = {
  rest: { scale: 1, rotate: 0 },
  hover: { scale: 1.08, rotate: -1.5, transition: { duration: 0.7, ease: easeOut } },
};
const bar: Variants = {
  rest: { y: "160%", opacity: 0 },
  hover: { y: 0, opacity: 1, transition: { duration: 0.5, ease: easeOut } },
};

const ProductCard = ({
  product,
  index,
  fill = false,
  dimmed = false,
  contain = false,
  className,
}: ProductCardProps) => {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 28, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.8,
        delay: shouldReduceMotion ? 0 : (index % 4) * 0.07,
        ease: easeOut,
      }}
      className={cn("h-full", className)}
    >
      <motion.div
        initial='rest'
        whileHover='hover'
        whileFocus='hover'
        animate={
          dimmed
            ? { opacity: 0.22, scale: 0.97, filter: "grayscale(1) blur(1.5px)" }
            : { opacity: 1, scale: 1, filter: "grayscale(0) blur(0px)" }
        }
        transition={{ duration: 0.5, ease: easeOut }}
        className={cn("h-full", dimmed && "pointer-events-none")}
      >
        <Link
          href={`/product/${product.id}`}
          className='block h-full'
          tabIndex={dimmed ? -1 : 0}
        >
          <motion.div variants={lift} className='h-full'>
            <Card className='group flex h-full flex-col overflow-hidden border-border/50 bg-card py-0 transition-[border-color,box-shadow] duration-500 hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/15'>
              <CardContent className='flex flex-1 flex-col p-0'>
                <div
                  className={cn(
                    "relative overflow-hidden bg-secondary/30",
                    fill ? "min-h-[240px] flex-1" : "aspect-square"
                  )}
                >
                  <motion.div variants={zoom} className='h-full w-full'>
                    <Image
                      src={product.image || "/placeholder.svg"}
                      alt={product.name}
                      width={fill ? 700 : 300}
                      height={fill ? 700 : 300}
                      loading='lazy'
                      className={cn("h-full w-full", contain ? "object-contain" : "object-cover")}
                    />
                  </motion.div>
                  {isOnSale(product) && (
                    <motion.div
                      className='absolute right-2 top-2'
                      animate={shouldReduceMotion ? undefined : { y: [0, -4, 0] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <Badge className='bg-primary text-primary-foreground'>
                        SALE
                      </Badge>
                    </motion.div>
                  )}
                  {!product.inStock && (
                    <div className='absolute inset-0 flex items-center justify-center bg-background/80'>
                      <Badge variant='secondary'>Out of Stock</Badge>
                    </div>
                  )}
                  {product.inStock && (
                    <motion.div
                      variants={bar}
                      className='absolute inset-x-3 bottom-3 flex h-11 items-center justify-center gap-2 rounded-lg bg-foreground text-sm font-semibold text-background'
                    >
                      View details <ArrowUpRight className='h-4 w-4' />
                    </motion.div>
                  )}
                </div>
                <div className='p-4'>
                  <div className='mb-1 flex items-start justify-between gap-2'>
                    <h3 className='text-balance font-semibold leading-tight transition-colors duration-300 group-hover:text-primary'>
                      {product.name}
                    </h3>
                  </div>
                  <p className='mb-2 flex items-center gap-2 text-sm text-muted-foreground'>
                    <BrandLogo name={product.brand.name} className='h-4 w-4 text-[10px]' />
                    {product.brand.name}
                  </p>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-2'>
                      {isOnSale(product) ? (
                        <>
                          <p className='text-lg font-bold text-primary'>
                            ₱{Number(product.discountPrice)}
                          </p>
                          <p className='text-sm text-muted-foreground line-through'>
                            ₱{Number(product.price)}
                          </p>
                        </>
                      ) : (
                        <p className='text-lg font-bold text-primary'>
                          ₱{Number(product.price)}
                        </p>
                      )}
                    </div>
                    <Badge variant='outline' className='text-xs'>
                      {product.category}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </Link>
      </motion.div>
    </motion.div>
  );
};

export default ProductCard;
