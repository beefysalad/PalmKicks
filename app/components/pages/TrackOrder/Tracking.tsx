"use client";
import { Button } from "@/components/ui/button";
import { ORDER_STATUS_FLOW } from "@/app/shared/order-status";
import type { OrderStatus } from "@/app/shared/order-lifecycle";
import type { PublicOrder } from "@/app/shared/types/order";
import { easeOut, fadeUp, springBouncy, stagger } from "@/lib/motion";
import { usePublicOrder } from "@/lib/orders/hooks";
import { paymentLabel, statusLabel } from "@/lib/orders/ui-helpers";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  Home,
  Loader2,
  Package,
  PackageCheck,
  PackageSearch,
  Truck,
  Cog,
  ClipboardCheck,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";

type FlowStatus = (typeof ORDER_STATUS_FLOW)[number];

const STEP_META: Record<FlowStatus, { label: string; icon: LucideIcon }> = {
  pending: { label: "Order placed", icon: ClipboardCheck },
  confirmed: { label: "Confirmed", icon: PackageCheck },
  processing: { label: "Processing", icon: Cog },
  shipped: { label: "Shipped", icon: Truck },
  delivered: { label: "Delivered", icon: Home },
};

const HEADLINE: Record<OrderStatus, string> = {
  pending: "We've received your order",
  confirmed: "Your order is confirmed",
  processing: "We're preparing your order",
  shipped: "Your order is on its way",
  delivered: "Your order was delivered",
  cancelled: "This order was cancelled",
};

const STEP_DELAY = 0.22;
const LAST = ORDER_STATUS_FLOW.length - 1;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const peso = (n: number) =>
  `₱${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const StepDot = ({
  status,
  index,
  current,
  reduce,
}: {
  status: FlowStatus;
  index: number;
  current: number;
  reduce: boolean;
}) => {
  const done = index < current || (index === current && status === "delivered");
  const isCurrent = index === current && !done;
  const Icon = STEP_META[status].icon;
  const delay = reduce ? 0 : 0.3 + index * STEP_DELAY;

  return (
    <div className='relative h-10 w-10 flex-none'>
      {isCurrent && !reduce && (
        <motion.span
          aria-hidden
          className='absolute inset-0 rounded-full bg-primary'
          initial={{ scale: 1, opacity: 0 }}
          animate={{ scale: [1, 2.2], opacity: [0.5, 0] }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeOut",
            delay: delay + 0.4,
          }}
        />
      )}
      {index <= current ? (
        <motion.span
          initial={reduce ? false : { scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ ...springBouncy, delay }}
          className='absolute inset-0 flex items-center justify-center rounded-full bg-primary text-primary-foreground'
        >
          {done ? (
            <Check className='h-[18px] w-[18px]' strokeWidth={3} />
          ) : (
            <Icon className='h-[18px] w-[18px]' />
          )}
        </motion.span>
      ) : (
        <span className='absolute inset-0 box-border rounded-full border-2 border-border bg-background' />
      )}
    </div>
  );
};

const Timeline = ({ status, reduce }: { status: FlowStatus; reduce: boolean }) => {
  const current = ORDER_STATUS_FLOW.indexOf(status);
  const progress = current / LAST;
  const fill = {
    duration: reduce ? 0 : 0.3 + current * STEP_DELAY,
    delay: reduce ? 0 : 0.3,
    ease: "linear" as const,
  };

  return (
    <>
      {/* Wide screens: horizontal track */}
      <div className='relative mb-3 mt-12 hidden sm:block'>
        <div className='absolute left-[10%] right-[10%] top-[19px] h-[3px] rounded bg-border' />
        <motion.div
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={fill}
          style={{ width: `${progress * 80}%`, transformOrigin: "left" }}
          className='absolute left-[10%] top-[19px] h-[3px] rounded bg-primary'
        />
        <ol className='relative grid grid-cols-5 text-center text-sm'>
          {ORDER_STATUS_FLOW.map((s, i) => (
            <li key={s} className='flex flex-col items-center'>
              <div className='mb-3'>
                <StepDot status={s} index={i} current={current} reduce={reduce} />
              </div>
              <span
                className={cn(
                  i < current && "text-foreground",
                  i === current && "font-semibold",
                  i > current && "text-muted-foreground"
                )}
                aria-current={i === current ? "step" : undefined}
              >
                {STEP_META[s].label}
              </span>
            </li>
          ))}
        </ol>
      </div>

      {/* Phones: vertical track */}
      <ol className='relative mt-8 sm:hidden'>
        <div className='absolute bottom-5 left-5 top-5 w-[3px] -translate-x-1/2 rounded bg-border' />
        <motion.div
          initial={reduce ? false : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={fill}
          style={{ height: `calc((100% - 2.5rem) * ${progress})`, transformOrigin: "top" }}
          className='absolute left-5 top-5 w-[3px] -translate-x-1/2 rounded bg-primary'
        />
        {ORDER_STATUS_FLOW.map((s, i) => (
          <li
            key={s}
            className={cn("relative flex items-center gap-4", i < LAST && "pb-6")}
            aria-current={i === current ? "step" : undefined}
          >
            <StepDot status={s} index={i} current={current} reduce={reduce} />
            <span
              className={cn(
                "text-[15px]",
                i === current ? "font-semibold" : i > current && "text-muted-foreground"
              )}
            >
              {STEP_META[s].label}
            </span>
          </li>
        ))}
      </ol>
    </>
  );
};

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <h3 className='mb-3.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
    {children}
  </h3>
);

const OrderResult = ({ order, reduce }: { order: PublicOrder; reduce: boolean }) => {
  const cancelled = order.status === "cancelled";
  const activity: { label: string; at: string }[] = [
    ...(order.shippedAt ? [{ label: "Shipped", at: order.shippedAt }] : []),
    { label: "Order placed", at: order.createdAt },
  ];

  return (
    <div className='rounded-2xl border border-border/70 bg-card p-5 sm:p-8'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <div className='min-w-0'>
          <p className='break-all text-[13px] text-muted-foreground'>
            Order <span className='font-mono'>{order.id}</span> · placed{" "}
            {formatDate(order.createdAt)}
          </p>
          <h2 className='mt-1.5 text-2xl font-bold tracking-[-0.03em] sm:text-3xl'>
            {HEADLINE[order.status]}
          </h2>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium",
            cancelled
              ? "border-destructive/35 bg-destructive/10 text-destructive"
              : "border-primary/35 bg-primary/10 text-primary"
          )}
        >
          <span
            className={cn(
              "h-[7px] w-[7px] rounded-full",
              cancelled ? "bg-destructive" : "bg-primary"
            )}
          />
          {statusLabel[order.status]}
        </span>
      </div>

      {cancelled ? (
        <motion.div
          role='status'
          initial={reduce ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: easeOut }}
          className='mt-8 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4'
        >
          <XCircle className='mt-0.5 h-5 w-5 flex-none text-destructive' />
          <div>
            <h3 className='font-semibold'>Cancelled</h3>
            <p className='mt-1 text-sm text-muted-foreground'>
              This order has been cancelled. Contact PalmKicks if you need help.
            </p>
          </div>
        </motion.div>
      ) : (
        <Timeline status={order.status as FlowStatus} reduce={reduce} />
      )}

      <div className='my-8 h-px bg-border' />

      <div className='flex flex-wrap gap-8'>
        <div className='min-w-0 flex-[1_1_320px]'>
          <SectionLabel>Items</SectionLabel>
          <motion.ul
            variants={stagger(0.08, reduce ? 0 : 0.2)}
            initial={reduce ? "show" : "hidden"}
            animate='show'
            className='space-y-3'
          >
            {order.items.map((item, index) => (
              <motion.li
                variants={fadeUp}
                key={`${item.name}-${item.size}-${item.color}-${index}`}
                className='flex items-center gap-4'
              >
                <div className='h-[76px] w-[76px] flex-none overflow-hidden rounded-lg bg-secondary/35'>
                  <Image
                    src={item.image || "/placeholder.svg"}
                    alt={item.name}
                    width={152}
                    height={152}
                    className='h-full w-full object-contain'
                  />
                </div>
                <div className='min-w-0 flex-1'>
                  <p className='font-semibold'>{item.name}</p>
                  <p className='mt-0.5 text-[13px] text-muted-foreground'>
                    Size {item.size} · {item.color} · Qty {item.quantity}
                  </p>
                </div>
                <p className='font-semibold tabular-nums'>
                  {peso(item.price * item.quantity)}
                </p>
              </motion.li>
            ))}
          </motion.ul>
          <div className='mt-5 flex items-baseline justify-between border-t border-border pt-4 font-bold'>
            <span>Total</span>
            <span className='text-xl tabular-nums text-primary'>{peso(order.total)}</span>
          </div>
        </div>

        <div className='min-w-0 flex-[1_1_260px] space-y-8'>
          <div>
            <SectionLabel>Activity</SectionLabel>
            <ol className='space-y-4 text-sm'>
              {activity.map((a, i) => (
                <li key={a.label} className='flex gap-3'>
                  <span
                    className={cn(
                      "mt-1.5 h-2 w-2 flex-none rounded-full",
                      i === 0 && !cancelled ? "bg-primary" : "bg-neutral-600"
                    )}
                  />
                  <div>
                    <p className='font-semibold'>{a.label}</p>
                    <p className='mt-0.5 text-muted-foreground'>{formatDate(a.at)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <SectionLabel>{order.meetupLocation ? "Meetup location" : "Shipping"}</SectionLabel>
            {(order.status === "shipped" || order.status === "delivered") && (
              <dl className='mb-3 space-y-2 text-sm'>
                <div>
                  <dt className='text-muted-foreground'>Courier</dt>
                  <dd className='break-words font-medium'>{order.courier || "Not available"}</dd>
                </div>
                <div>
                  <dt className='text-muted-foreground'>Tracking number</dt>
                  <dd className='break-all font-mono'>{order.trackingNumber || "Not available"}</dd>
                </div>
              </dl>
            )}
            <p className='font-medium'>{order.customerFirstName}</p>
            <p className='mt-1 text-sm text-muted-foreground'>
              {order.meetupLocation ? order.meetupLocation : order.shippingCity}
            </p>
            <p className='mt-3 text-sm text-muted-foreground'>
              Payment: {paymentLabel[order.paymentStatus]}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const Tracking = () => {
  const [orderId, setOrderId] = useState("");
  const [searchedOrderId, setSearchedOrderId] = useState<string | null>(null);
  const reduceMotion = !!useReducedMotion();

  // Use the hook with the searched order ID
  const {
    data: order,
    isLoading,
    error,
  } = usePublicOrder(searchedOrderId || "");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim()) return;
    setSearchedOrderId(orderId.trim());
  };

  return (
    <div className='relative mx-auto max-w-[880px]'>
      <div
        aria-hidden
        className='pointer-events-none absolute left-1/2 top-[-60px] h-[460px] w-[760px] max-w-[160vw] -translate-x-1/2 bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--primary)_12%,transparent),transparent)]'
      />
      <motion.div
        variants={stagger(0.08)}
        initial={reduceMotion ? "show" : "hidden"}
        animate='show'
        className='relative'
      >
        <motion.div variants={fadeUp} className='text-center'>
          <h1 className='mb-3 text-balance text-4xl font-bold leading-[1.02] tracking-[-0.045em] sm:text-6xl'>
            Track Your <span className='text-primary'>Order</span>
          </h1>
          <p className='mx-auto mb-7 max-w-md text-lg text-muted-foreground'>
            Enter the order number from your confirmation email.
          </p>
        </motion.div>

        <motion.form
          variants={fadeUp}
          onSubmit={handleSearch}
          className='mb-8 flex flex-wrap gap-2.5'
        >
          <label
            htmlFor='orderId'
            className='flex h-[52px] min-w-0 flex-[1_1_240px] items-center gap-2.5 rounded-[10px] border border-border bg-card px-4 transition-[border-color,box-shadow] focus-within:border-primary/60 focus-within:ring-[3px] focus-within:ring-primary/15'
          >
            <span className='sr-only'>Order ID</span>
            <PackageSearch aria-hidden className='h-[18px] w-[18px] flex-none text-muted-foreground' />
            <input
              id='orderId'
              placeholder='PK-2026-0001'
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              autoComplete='off'
              className='w-full bg-transparent font-mono text-base outline-none placeholder:text-muted-foreground'
            />
          </label>
          <motion.div
            whileHover={reduceMotion ? undefined : { y: -2 }}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.3, ease: easeOut }}
            className='max-sm:w-full'
          >
            <Button
              type='submit'
              disabled={isLoading}
              className='h-[52px] w-full rounded-[10px] px-8 text-base transition-shadow duration-300 hover:shadow-lg hover:shadow-primary/30'
            >
              {isLoading ? (
                <Loader2 className='h-4 w-4 animate-spin' />
              ) : null}
              Track Order
            </Button>
          </motion.div>
        </motion.form>

        <AnimatePresence mode='wait'>
          {searchedOrderId && error && (
            <motion.div
              key='not-found'
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: easeOut }}
              className='rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-10 text-center'
            >
              <Package className='mx-auto mb-4 h-12 w-12 text-muted-foreground' />
              <h3 className='mb-2 text-lg font-semibold'>Order Not Found</h3>
              <p className='text-sm text-muted-foreground'>
                We couldn&apos;t find an order with that ID. Please check and try
                again.
              </p>
            </motion.div>
          )}

          {order && (
            <motion.div
              key={`order-${order.id}`}
              initial={reduceMotion ? false : { opacity: 0, y: 24, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: easeOut }}
            >
              <OrderResult order={order} reduce={reduceMotion} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default Tracking;
