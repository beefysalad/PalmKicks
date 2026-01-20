"use client";
import { Button } from "@/components/ui/button";
import { MAX_ITEM_QUANTITY } from "@/lib/cart-limits";
import { easeOut, fadeUp, spring, springBouncy, stagger } from "@/lib/motion";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { ArrowLeft, ArrowRight, Minus, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "../../shared/CartProvider";
import AnimatedPrice from "./AnimatedPrice";
import EmptyCart from "./EmptyCart";
import Recommended from "./Recommended";

const Cart = () => {
  const { items, updateQuantity, removeItem, total } = useCart();
  const reduceMotion = useReducedMotion();

  const units = items.reduce((sum, item) => sum + item.quantity, 0);
  const tap = reduceMotion ? undefined : { scale: 0.88 };

  if (items.length === 0) {
    return (
      <>
        <EmptyCart />
        <Recommended />
      </>
    );
  }

  return (
    <>
      <motion.div
        variants={stagger(0.08)}
        initial={reduceMotion ? "show" : "hidden"}
        animate='show'
        className='mb-8 flex flex-wrap items-end justify-between gap-4'
      >
        <div>
          <motion.h1
            variants={fadeUp}
            className='text-4xl font-bold leading-none tracking-[-0.045em] md:text-5xl'
          >
            Shopping <span className='text-primary'>Cart</span>
          </motion.h1>
          <motion.p variants={fadeUp} className='mt-3 text-muted-foreground'>
            {units} {units === 1 ? "item" : "items"} ready for checkout
          </motion.p>
        </div>
        <motion.div variants={fadeUp}>
          <Link
            href='/shop'
            className='group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground'
          >
            <ArrowLeft className='h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1 motion-reduce:transition-none' />
            Continue shopping
          </Link>
        </motion.div>
      </motion.div>

      <div className='grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]'>
        <div className='flex flex-col gap-3.5'>
          <AnimatePresence mode='popLayout' initial={false}>
            {items.map((item) => (
              <motion.div
                key={`${item.id}-${item.size}-${item.color}`}
                layout={!reduceMotion}
                initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  reduceMotion
                    ? { opacity: 0, transition: { duration: 0 } }
                    : { opacity: 0, x: -60, scale: 0.96, transition: { duration: 0.3, ease: easeOut } }
                }
                transition={{ ...spring, opacity: { duration: 0.3 } }}
                className='flex flex-col gap-4 rounded-xl border border-border/70 bg-card p-3.5 transition-colors duration-300 hover:border-primary/40 sm:flex-row sm:items-center sm:gap-5'
              >
                <div className='h-40 w-full flex-none overflow-hidden rounded-lg bg-secondary/35 sm:h-32 sm:w-32'>
                  <Image
                    src={item.image || "/placeholder.svg"}
                    alt={item.name}
                    width={256}
                    height={256}
                    className='h-full w-full object-contain'
                  />
                </div>

                <div className='min-w-0 flex-1'>
                  <h3 className='text-lg font-semibold leading-snug'>
                    {item.name}
                  </h3>
                  <div className='mt-2 flex flex-wrap gap-1.5'>
                    <span className='rounded-full border border-border px-2.5 py-0.5 text-xs text-foreground/80'>
                      Size {item.size}
                    </span>
                    <span className='rounded-full border border-border px-2.5 py-0.5 text-xs text-foreground/80'>
                      {item.color}
                    </span>
                  </div>
                  <button
                    type='button'
                    onClick={() => removeItem(item.id, item.size, item.color)}
                    className='mt-3 py-1 text-[13px] text-muted-foreground transition-colors hover:text-destructive'
                  >
                    Remove
                  </button>
                </div>

                <div className='flex items-center justify-between gap-3.5 sm:flex-col sm:items-end'>
                  <AnimatedPrice
                    value={item.price * item.quantity}
                    className='text-xl font-bold text-primary'
                  />
                  <div className='flex items-center gap-2.5'>
                    <motion.button
                      type='button'
                      whileTap={tap}
                      transition={springBouncy}
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() =>
                        updateQuantity(item.id, item.size, item.color, item.quantity - 1)
                      }
                      className='flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background transition-colors hover:border-neutral-600 hover:bg-secondary'
                    >
                      <Minus className='h-3.5 w-3.5' />
                    </motion.button>
                    <span className='relative inline-flex h-6 min-w-6 items-center justify-center overflow-hidden font-semibold tabular-nums'>
                      <AnimatePresence mode='popLayout' initial={false}>
                        <motion.span
                          key={item.quantity}
                          initial={reduceMotion ? false : { y: 10, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={reduceMotion ? { opacity: 0 } : { y: -10, opacity: 0 }}
                          transition={{ duration: 0.2, ease: easeOut }}
                        >
                          {item.quantity}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                    <motion.button
                      type='button'
                      whileTap={item.quantity >= MAX_ITEM_QUANTITY ? undefined : tap}
                      transition={springBouncy}
                      aria-label={`Increase quantity of ${item.name}`}
                      disabled={item.quantity >= MAX_ITEM_QUANTITY}
                      onClick={() =>
                        updateQuantity(item.id, item.size, item.color, item.quantity + 1)
                      }
                      className='flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background transition-colors hover:border-neutral-600 hover:bg-secondary disabled:pointer-events-none disabled:opacity-40'
                    >
                      <Plus className='h-3.5 w-3.5' />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <motion.aside
          initial={reduceMotion ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: easeOut }}
          className='flex flex-col gap-4 rounded-xl border border-border/70 bg-card p-6 lg:sticky lg:top-24'
        >
          <h2 className='text-xl font-semibold'>Order Summary</h2>
          <div className='flex justify-between text-sm'>
            <span className='text-muted-foreground'>Subtotal</span>
            <AnimatedPrice value={total} className='font-medium' />
          </div>
          <div className='flex justify-between text-sm'>
            <span className='text-muted-foreground'>Shipping</span>
            <span className='text-[13px] font-medium'>Calculated at checkout</span>
          </div>
          <div className='h-px bg-border' />
          <div className='flex items-baseline justify-between text-lg font-bold'>
            <span>Total</span>
            <AnimatedPrice value={total} className='text-2xl text-primary' />
          </div>
          <motion.div
            whileHover={reduceMotion ? undefined : { y: -2 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            transition={spring}
          >
            <Button
              asChild
              size='lg'
              className='h-12 w-full text-base transition-shadow duration-300 hover:shadow-lg hover:shadow-primary/30'
            >
              <Link href='/checkout'>
                Proceed to Checkout
                <ArrowRight className='ml-2 h-4 w-4' />
              </Link>
            </Button>
          </motion.div>
        </motion.aside>
      </div>

      <Recommended />
    </>
  );
};

export default Cart;
