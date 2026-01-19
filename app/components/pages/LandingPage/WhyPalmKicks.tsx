"use client";
import { motion, useReducedMotion } from "framer-motion";
import { Zap, Shield, Package } from "lucide-react";
import type { ReactNode } from "react";
import { fadeUp, spring, stagger, viewportOnce } from "@/lib/motion";
import { cn } from "@/lib/utils";

const Icon = ({ children }: { children: ReactNode }) => (
  <motion.div
    variants={{ rest: { rotate: 0, scale: 1 }, hover: { rotate: -10, scale: 1.15 } }}
    transition={spring}
    className='relative mb-4 inline-flex rounded-full bg-primary/10 p-4 text-primary'
  >
    {children}
  </motion.div>
);

const Tile = ({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) => (
  <motion.div
    variants={fadeUp}
    whileHover='hover'
    className={cn(
      "relative overflow-hidden rounded-2xl border border-border/60 bg-card/60 p-8 transition-colors duration-300 hover:border-primary/45",
      className
    )}
  >
    <motion.div
      className='h-full'
      variants={{ rest: { y: 0 }, hover: { y: -4 } }}
      transition={spring}
    >
      {children}
    </motion.div>
  </motion.div>
);

const WhyPalmKicks = () => {
  const reduce = useReducedMotion();
  const loop = (duration: number, extra = {}) =>
    reduce
      ? undefined
      : { duration, repeat: Infinity, ease: "linear" as const, ...extra };

  return (
    <section
      id='why'
      className='border-y border-border/40 bg-secondary/20 py-14 md:py-24'
    >
      <div className='mx-auto w-full max-w-[1240px] px-4'>
        <motion.h2
          variants={fadeUp}
          initial='hidden'
          whileInView='show'
          viewport={viewportOnce}
          className='mb-12 text-center text-3xl font-bold tracking-tight md:text-5xl'
        >
          Why Choose Palm Kicks
        </motion.h2>

        <motion.div
          variants={stagger(0.12)}
          initial='hidden'
          whileInView='show'
          viewport={viewportOnce}
          className='grid gap-5 md:grid-cols-3'
        >
          {/* Shipping: an animated route */}
          <Tile className='md:col-span-2'>
            <svg
              aria-hidden='true'
              viewBox='0 0 520 120'
              fill='none'
              className='absolute right-6 top-7 hidden w-[55%] max-w-[420px] sm:block'
            >
              <path
                d='M8 96C80 96 90 28 170 36s70 56 150 40 70-52 192-52'
                className='stroke-border'
                strokeWidth='2'
              />
              <motion.path
                d='M8 96C80 96 90 28 170 36s70 56 150 40 70-52 192-52'
                className='stroke-primary'
                strokeWidth='2.5'
                strokeLinecap='round'
                strokeDasharray='10 14'
                animate={reduce ? undefined : { strokeDashoffset: [0, -24] }}
                transition={loop(1.1)}
              />
              <circle cx='8' cy='96' r='6' className='fill-primary' />
              <circle cx='512' cy='24' r='8' className='fill-primary' />
              <motion.circle
                cx='512'
                cy='24'
                r='8'
                className='stroke-primary'
                fill='none'
                style={{ transformOrigin: "512px 24px" }}
                animate={reduce ? undefined : { scale: [1, 2.4], opacity: [0.8, 0] }}
                transition={loop(2.4, { ease: "easeOut" })}
              />
            </svg>
            <Icon>
              <Zap className='h-7 w-7' />
            </Icon>
            <div className='h-16 sm:h-[70px]' />
            <h3 className='mb-2 text-2xl font-semibold'>Nationwide Shipping</h3>
            <p className='max-w-sm text-sm text-muted-foreground'>
              Fast and reliable delivery across the country
            </p>
          </Tile>

          {/* Authentic: a pulsing shield */}
          <Tile>
            <Icon>
              <motion.span
                className='absolute inset-0 rounded-full border-2 border-primary'
                animate={reduce ? undefined : { scale: [0.6, 1.9], opacity: [0.7, 0] }}
                transition={loop(2.4, { ease: "easeOut" })}
              />
              <Shield className='h-7 w-7' />
            </Icon>
            <h3 className='mb-2 text-2xl font-semibold'>100% Authentic</h3>
            <p className='text-sm text-muted-foreground'>
              Only genuine products from verified sources
            </p>
          </Tile>

          {/* Tracking: a progress bar that fills */}
          <Tile className='md:col-span-3'>
            <div className='flex flex-wrap items-center justify-between gap-8'>
              <div>
                <Icon>
                  <Package className='h-7 w-7' />
                </Icon>
                <h3 className='mb-2 text-2xl font-semibold'>Easy Tracking</h3>
                <p className='text-sm text-muted-foreground'>
                  Track your order status anytime, anywhere
                </p>
              </div>
              <div className='min-w-[260px] max-w-[560px] flex-1'>
                <div className='mb-2.5 flex justify-between text-sm text-muted-foreground'>
                  <span>Ordered</span>
                  <span>Shipped</span>
                  <span>Delivered</span>
                </div>
                <div className='h-1 rounded-full bg-border'>
                  <motion.div
                    className='h-full origin-left rounded-full bg-primary'
                    initial={{ scaleX: reduce ? 1 : 0 }}
                    animate={reduce ? undefined : { scaleX: [0, 1, 1] }}
                    transition={
                      reduce
                        ? undefined
                        : {
                            duration: 4,
                            times: [0, 0.55, 1],
                            repeat: Infinity,
                            ease: [0.16, 1, 0.3, 1],
                          }
                    }
                  />
                </div>
              </div>
            </div>
          </Tile>
        </motion.div>
      </div>
    </section>
  );
};

export default WhyPalmKicks;
