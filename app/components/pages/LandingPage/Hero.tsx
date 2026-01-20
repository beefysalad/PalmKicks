"use client";
import { Button } from "@/components/ui/button";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, type MouseEvent, type ReactNode } from "react";
import BrandLogo from "../../shared/BrandLogo";
import ShoeArt from "../../shared/ShoeArt";
import FloatingOrbs from "./FloatingOrbs";
import { easeOut, fadeUp, springBouncy, stagger } from "@/lib/motion";

const WORDS = [
  { text: "Your" },
  { text: "Premium" },
  { text: "Destination" },
  { text: "for" },
  { text: "Authentic", accent: true },
  { text: "Sneakers", accent: true },
];

const ORBIT = [
  "Nike",
  "Puma",
  "Adidas",
  "Fila",
  "New Balance",
  "Under Armour",
  "Jordan",
  "Reebok",
].map(
  (name, i, all) => {
    const a = (i / all.length) * Math.PI * 2 - Math.PI / 2;
    return {
      name,
      left: Math.round((50 + 50 * Math.cos(a)) * 100) / 100,
      top: Math.round((50 + 50 * Math.sin(a)) * 100) / 100,
    };
  }
);
const ORBIT_SECONDS = 36;

const wordVariants = {
  hidden: { y: "112%", rotate: 4 },
  show: { y: "0%", rotate: 0, transition: { duration: 1, ease: easeOut } },
};

/** Counts from 0 to `to` once, then settles. */
const CountUp = ({ to, suffix = "" }: { to: number; suffix?: string }) => {
  const reduce = useReducedMotion();
  const value = useMotionValue(reduce ? to : 0);
  const text = useTransform(value, (n) => `${Math.round(n)}${suffix}`);

  useEffect(() => {
    if (reduce) return;
    const controls = animate(value, to, {
      duration: 1.8,
      delay: 0.6,
      ease: easeOut,
    });
    return () => controls.stop();
  }, [reduce, to, value]);

  return <motion.span>{text}</motion.span>;
};

interface LayerProps {
  x: MotionValue<number>;
  y: MotionValue<number>;
  depth: number;
  className?: string;
  children: ReactNode;
}

/** A parallax layer: moves proportionally to `depth` as the cursor moves. */
const Layer = ({ x, y, depth, className, children }: LayerProps) => {
  const tx = useTransform(x, (v) => v * depth);
  const ty = useTransform(y, (v) => v * depth);
  return (
    <motion.div style={{ x: tx, y: ty }} className={className}>
      {children}
    </motion.div>
  );
};

const Chip = ({
  delay,
  children,
}: {
  delay: number;
  children: ReactNode;
}) => {
  const reduce = useReducedMotion();
  return (
    <motion.div
      animate={reduce ? undefined : { y: [0, -12, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay }}
      className='rounded-2xl border border-border bg-card/80 px-4 py-3 backdrop-blur-md'
    >
      {children}
    </motion.div>
  );
};

const Hero = () => {
  const reduce = useReducedMotion();

  // Cursor position normalised to [-1, 1], smoothed with a spring.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 80, damping: 18 });
  const sy = useSpring(my, { stiffness: 80, damping: 18 });

  // Scroll-linked: the stage lifts and fades as you leave the hero.
  const { scrollY } = useScroll();
  const stageY = useTransform(scrollY, [0, 600], [0, -70]);
  const stageScale = useTransform(scrollY, [0, 600], [1, 0.94]);
  const stageOpacity = useTransform(scrollY, [0, 600], [1, 0.4]);

  const onMove = (e: MouseEvent<HTMLElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <section
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className='relative overflow-hidden px-4 py-14 md:py-20 lg:py-24'
    >
      <FloatingOrbs />
      <div className='container relative z-10 mx-auto flex flex-wrap items-center gap-10 lg:flex-nowrap'>
        <motion.div
          className='min-w-0 flex-1 basis-[460px]'
          variants={stagger(0.12, 0.1)}
          initial='hidden'
          animate='show'
        >
          <motion.div
            variants={{
              hidden: { opacity: 0, scale: 0.6, rotate: -12 },
              show: { opacity: 1, scale: 1, rotate: 0, transition: springBouncy },
            }}
            className='mb-7 inline-block'
          >
            <Image
              src='/logo.jpg'
              alt='Palm Kicks Logo'
              width={140}
              height={140}
              priority
              className='h-20 w-20 rounded-full md:h-24 md:w-24'
            />
          </motion.div>

          <motion.h1
            className='mb-6 text-balance text-5xl font-bold leading-[1.02] tracking-tighter sm:text-6xl lg:text-7xl'
            variants={stagger(0.06, 0.15)}
          >
            {WORDS.map((w) => (
              <span
                key={w.text}
                className='mr-[0.25em] inline-block overflow-hidden pb-[0.08em] align-top'
              >
                <motion.span
                  variants={wordVariants}
                  className={`inline-block ${w.accent ? "text-primary" : ""}`}
                >
                  {w.text}
                </motion.span>
              </span>
            ))}
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className='mb-9 max-w-xl text-pretty text-lg text-muted-foreground md:text-xl'
          >
            Explore the Tropics <span className='text-primary'>one step</span>{" "}
            at a time
          </motion.p>

          <motion.div
            variants={fadeUp}
            className='flex flex-col gap-3 sm:flex-row'
          >
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}>
              <Button size='lg' asChild className='group w-full gap-2 sm:w-auto'>
                <Link href='/shop'>
                  Shop Now
                  <ArrowRight className='h-4 w-4 transition-transform duration-300 group-hover:translate-x-1' />
                </Link>
              </Button>
            </motion.div>
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}>
              <Button
                size='lg'
                variant='outline'
                asChild
                className='w-full bg-transparent sm:w-auto'
              >
                <Link href='/track'>Track Order</Link>
              </Button>
            </motion.div>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className='mt-8 grid grid-cols-3 gap-3 md:hidden'
          >
            <div>
              <p className='text-2xl font-bold text-primary tabular-nums'>
                <CountUp to={100} suffix='+' />
              </p>
              <p className='text-xs text-muted-foreground'>Premium Kicks</p>
            </div>
            <div>
              <p className='text-2xl font-bold text-primary tabular-nums'>
                <CountUp to={100} suffix='%' />
              </p>
              <p className='text-xs text-muted-foreground'>Authentic</p>
            </div>
            <div>
              <p className='text-2xl font-bold text-primary'>Fast</p>
              <p className='text-xs text-muted-foreground'>Shipping</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Parallax stage */}
        <motion.div
          aria-hidden='true'
          style={reduce ? undefined : { y: stageY, scale: stageScale, opacity: stageOpacity }}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.4, ease: easeOut }}
          className='relative min-h-[300px] w-full flex-1 basis-[420px] md:min-h-[520px]'
        >
          <Layer x={sx} y={sy} depth={-10} className='absolute inset-0'>
            <div className='absolute inset-[14%] rounded-full bg-[radial-gradient(circle_at_35%_30%,color-mix(in_oklch,var(--primary)_38%,transparent),transparent_70%)]' />
            <motion.div
              className='absolute inset-[6%] rounded-full border border-dashed border-primary/35'
              animate={reduce ? undefined : { rotate: 360 }}
              transition={{ duration: ORBIT_SECONDS, repeat: Infinity, ease: "linear" }}
            >
              {ORBIT.map((b) => (
                <div
                  key={b.name}
                  className='absolute hidden -translate-x-1/2 -translate-y-1/2 md:block'
                  style={{ left: `${b.left}%`, top: `${b.top}%` }}
                >
                  {/* Counter-rotate so each logo stays upright while the ring spins. */}
                  <motion.div
                    animate={reduce ? undefined : { rotate: -360 }}
                    transition={{ duration: ORBIT_SECONDS, repeat: Infinity, ease: "linear" }}
                    className='flex h-14 w-14 items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-lg backdrop-blur-md md:h-14 md:w-14'
                  >
                    <BrandLogo name={b.name} className='h-6 w-6' />
                  </motion.div>
                </div>
              ))}
            </motion.div>
            <motion.div
              className='absolute inset-[18%] rounded-full border border-foreground/10'
              animate={reduce ? undefined : { rotate: -360 }}
              transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
            />
          </Layer>

          <Layer x={sx} y={sy} depth={-26} className='absolute inset-x-[4%] top-[18%]'>
            <ShoeArt logo='Nike' className='-rotate-[14deg] text-[#2fd6a1] drop-shadow-[0_40px_36px_rgba(0,0,0,.55)]' />
          </Layer>
          <Layer x={sx} y={sy} depth={44} className='absolute -left-[2%] bottom-[6%] w-[34%]'>
            <ShoeArt logo='Adidas' className='rotate-[10deg] text-[#e8a46b] drop-shadow-[0_18px_18px_rgba(0,0,0,.5)]' />
          </Layer>
          <Layer x={sx} y={sy} depth={-52} className='absolute -right-[2%] top-[2%] w-[28%]'>
            <ShoeArt logo='New Balance' className='-rotate-[22deg] text-[#7aa2f7] drop-shadow-[0_14px_14px_rgba(0,0,0,.5)]' />
          </Layer>

          <Layer x={sx} y={sy} depth={18} className='absolute left-[2%] top-[10%] hidden md:block'>
            <Chip delay={-1}>
              <p className='text-2xl font-bold leading-none text-primary tabular-nums'>
                <CountUp to={100} suffix='+' />
              </p>
              <p className='mt-1 text-xs text-muted-foreground'>Premium Kicks</p>
            </Chip>
          </Layer>
          <Layer x={sx} y={sy} depth={-22} className='absolute bottom-[22%] right-0 hidden md:block'>
            <Chip delay={-3}>
              <p className='text-2xl font-bold leading-none text-primary tabular-nums'>
                <CountUp to={100} suffix='%' />
              </p>
              <p className='mt-1 text-xs text-muted-foreground'>Authentic</p>
            </Chip>
          </Layer>
          <Layer x={sx} y={sy} depth={14} className='absolute -bottom-[2%] left-[38%] hidden md:block'>
            <Chip delay={-4.5}>
              <p className='text-2xl font-bold leading-none text-primary'>Fast</p>
              <p className='mt-1 text-xs text-muted-foreground'>Shipping</p>
            </Chip>
          </Layer>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
