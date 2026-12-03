"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ShoppingCart, Package, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";

import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "./CartProvider";
import { getDevelopmentEnvironment } from "@/helpers";
import { easeOut, spring, springBouncy } from "@/lib/motion";

const NAV_LINKS = [
  { id: "shop", href: "/shop", label: "Shop", Icon: ShoppingBag },
  { id: "track", href: "/track", label: "Track Order", Icon: Package },
  { id: "cart", href: "/cart", label: "Cart", Icon: ShoppingCart },
] as const;

const Navbar = () => {
  const { items } = useCart();
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: easeOut }}
      className='sticky top-0 z-50 w-full border-b border-border/40 bg-background/70 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60'
    >
      <div className='w-full flex h-16 items-center justify-between px-4'>
        <Link href='/' className='flex items-center'>
          <Image
            src='/logo.png'
            alt='Palm Kicks'
            width={40}
            height={40}
            className='h-10 w-10 rounded-full'
          />
          <span className='ml-2 text-xl font-bold'>
            Palm Kicks {getDevelopmentEnvironment()}
          </span>
        </Link>

        <nav
          className='flex items-center gap-1'
          onMouseLeave={() => setHovered(null)}
        >
          {NAV_LINKS.map(({ id, href, label, Icon }) => (
            <Button
              key={id}
              variant='ghost'
              size='icon'
              asChild
              className='relative hover:bg-transparent hover:text-foreground sm:w-auto sm:px-4'
            >
              <Link
                href={href}
                onMouseEnter={() => setHovered(id)}
                onFocus={() => setHovered(id)}
                onBlur={() => setHovered(null)}
              >
                {hovered === id && (
                  <motion.span
                    layoutId='nav-pill'
                    className='absolute inset-0 rounded-md bg-foreground/10'
                    transition={spring}
                  />
                )}
                <motion.span
                  className='relative z-10 flex items-center'
                  whileHover={{ scale: 1.06 }}
                  transition={spring}
                >
                  <Icon className='h-5 w-5' />
                  <span className='ml-2 hidden sm:inline'>{label}</span>
                </motion.span>
                {id === "cart" && (
                  <AnimatePresence>
                    {itemCount > 0 && (
                      <motion.span
                        key={itemCount}
                        initial={{ scale: 0.2 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0, transition: { duration: 0.12 } }}
                        transition={springBouncy}
                        className='absolute -right-1 -top-1 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground'
                      >
                        {itemCount}
                      </motion.span>
                    )}
                  </AnimatePresence>
                )}
              </Link>
            </Button>
          ))}
        </nav>
      </div>
    </motion.header>
  );
};

export default Navbar;
