"use client";
import { Button } from "@/components/ui/button";
import { easeOut, fadeUp, stagger } from "@/lib/motion";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ShoppingBag } from "lucide-react";
import Link from "next/link";

const EmptyCart = () => {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      variants={stagger(0.09)}
      initial={reduceMotion ? "show" : "hidden"}
      animate='show'
      className='relative flex min-h-[50vh] flex-col items-center justify-center rounded-2xl border border-dashed border-border px-4 py-16 text-center'
    >
      <motion.div
        variants={fadeUp}
        className='mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-border bg-card'
      >
        <motion.div
          animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <ShoppingBag className='h-10 w-10 text-primary' strokeWidth={1.6} />
        </motion.div>
      </motion.div>
      <motion.h2
        variants={fadeUp}
        className='mb-2 text-3xl font-bold tracking-[-0.03em]'
      >
        Your cart is empty
      </motion.h2>
      <motion.p variants={fadeUp} className='mb-7 text-muted-foreground'>
        Add some sneakers to get started
      </motion.p>
      <motion.div
        variants={fadeUp}
        whileHover={reduceMotion ? undefined : { y: -2 }}
        transition={{ duration: 0.3, ease: easeOut }}
      >
        <Button asChild size='lg'>
          <Link href='/shop'>
            Browse Collection
            <ArrowRight className='ml-2 h-4 w-4' />
          </Link>
        </Button>
      </motion.div>
    </motion.div>
  );
};

export default EmptyCart;
