"use client";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { usePagination } from "@/lib/hooks/usePagination";
import { useProducts } from "@/lib/products/hooks";
import { easeOut, fadeUp, spring, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import ProductCard from "./ProductCard";

enum Filter {
  MEN = "men",
  WOMEN = "women",
  KIDS = "kids",
  ALL = "all",
}

const ITEMS_PER_PAGE = 12;

const FILTER_VALUES = Object.values(Filter) as string[];

function parseFilter(value: string | null): Filter {
  return value && FILTER_VALUES.includes(value) ? (value as Filter) : Filter.ALL;
}

// Reads the initial gender filter from `?filter=` (e.g. /shop?filter=men).
// Keyed on the param so following another filter link re-initialises it.
const Shop = () => {
  const initialFilter = parseFilter(useSearchParams().get("filter"));
  return <ShopContent key={initialFilter} initialFilter={initialFilter} />;
};

const FILTER_TABS: { value: Filter; label: string }[] = [
  { value: Filter.ALL, label: "All" },
  { value: Filter.MEN, label: "Men" },
  { value: Filter.WOMEN, label: "Women" },
  { value: Filter.KIDS, label: "Kids" },
];

const ShopContent = ({ initialFilter }: { initialFilter: Filter }) => {
  const { data: products = [], isLoading } = useProducts();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filter, setFilter] = useState<Filter>(initialFilter);
  const reduceMotion = useReducedMotion();

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesFilter = filter === "all" || p.gender === filter;
      const matchesSearch = p.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [products, filter, searchQuery]);

  const {
    currentPage,
    totalPages,
    paginatedItems: paginatedProducts,
    handlePageChange,
  } = usePagination({
    items: filteredProducts,
    itemsPerPage: ITEMS_PER_PAGE,
    resetDeps: [searchQuery, filter],
  });

  const handleFilterChange = (newFilter: Filter) => {
    setFilter(newFilter);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  // The first card becomes a 2x2 bento only on the unfiltered, unsearched list.
  const showBento =
    filter === Filter.ALL && searchQuery.trim() === "" && currentPage === 1;
  const count = filteredProducts.length;

  return (
    <main className='min-h-screen'>
      <section className='relative overflow-hidden border-b border-border/40 bg-secondary/20 px-4 pb-14 pt-16'>
        <div
          aria-hidden
          className='pointer-events-none absolute left-1/2 top-[-220px] h-[420px] w-[720px] -translate-x-1/2 bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--primary)_14%,transparent),transparent)]'
        />
        <motion.div
          variants={stagger(0.08)}
          initial={reduceMotion ? "show" : "hidden"}
          animate='show'
          className='relative mx-auto max-w-3xl text-center'
        >
          <motion.h1
            variants={fadeUp}
            className='mb-4 text-balance text-5xl font-bold leading-[1.02] tracking-[-0.045em] sm:text-6xl'
          >
            Shop All <span className='text-primary'>Sneakers</span>
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className='mx-auto max-w-lg text-pretty text-lg text-muted-foreground'
          >
            Browse our complete collection of premium sneakers for men, women,
            and kids.
          </motion.p>
        </motion.div>
      </section>

      <div className='sticky top-16 z-10 border-b border-border/40 bg-background/80 backdrop-blur-lg'>
        <div className='mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3.5 sm:gap-4'>
          <div
            role='tablist'
            aria-label='Filter by category'
            className='relative flex rounded-[10px] border border-border bg-card p-[3px]'
          >
            {FILTER_TABS.map((tab) => {
              const active = filter === tab.value;
              return (
                <button
                  key={tab.value}
                  type='button'
                  role='tab'
                  aria-selected={active}
                  onClick={() => handleFilterChange(tab.value)}
                  className={cn(
                    "relative z-10 h-[34px] w-[64px] rounded-lg text-sm font-medium transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-[76px]",
                    active
                      ? "font-semibold text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId='shop-filter-pill'
                      transition={reduceMotion ? { duration: 0 } : spring}
                      className='absolute inset-0 -z-10 rounded-lg bg-primary'
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>

          <label className='relative flex h-[42px] min-w-[200px] max-w-[340px] flex-1 items-center'>
            <span className='sr-only'>Search sneakers</span>
            <Search
              aria-hidden
              className='pointer-events-none absolute left-3.5 h-4 w-4 text-muted-foreground'
            />
            <Input
              type='text'
              placeholder='Search sneakers...'
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className='h-[42px] rounded-[10px] bg-card pl-10 pr-9 dark:bg-card'
            />
            {searchQuery && (
              <button
                type='button'
                aria-label='Clear search'
                onClick={() => handleSearchChange("")}
                className='absolute right-2.5 flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground'
              >
                <X className='h-3.5 w-3.5' />
              </button>
            )}
          </label>

          <p
            aria-live='polite'
            className='ml-auto text-sm tabular-nums text-muted-foreground'
          >
            {isLoading ? "Loading..." : `${count} ${count === 1 ? "pair" : "pairs"}`}
          </p>
        </div>
      </div>

      <section className='mx-auto max-w-7xl px-4 pb-20 pt-8'>
        {isLoading ? (
          <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className='overflow-hidden rounded-xl border border-border/50 bg-card'
              >
                <div className='aspect-square animate-pulse bg-secondary/40' />
                <div className='space-y-2 p-4'>
                  <div className='h-4 w-3/4 animate-pulse rounded bg-secondary/60' />
                  <div className='h-3 w-1/3 animate-pulse rounded bg-secondary/40' />
                </div>
              </div>
            ))}
            <span className='sr-only'>Loading products...</span>
          </div>
        ) : count > 0 ? (
          <>
            <motion.div
              layout={!reduceMotion}
              className='relative grid grid-flow-dense grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
            >
              <AnimatePresence mode='popLayout' initial={false}>
                {paginatedProducts.map((product, index) => {
                  const isBento = showBento && index === 0;
                  return (
                    <motion.div
                      key={product.id}
                      layout={!reduceMotion}
                      initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={
                        reduceMotion
                          ? { opacity: 0, transition: { duration: 0 } }
                          : { opacity: 0, scale: 0.94, transition: { duration: 0.2 } }
                      }
                      transition={{
                        layout: reduceMotion ? { duration: 0 } : { duration: 0.6, ease: easeOut },
                        duration: 0.35,
                        ease: easeOut,
                      }}
                      className={cn(
                        isBento && "sm:col-span-2 sm:row-span-2"
                      )}
                    >
                      <ProductCard
                        product={product}
                        index={index}
                        fill={isBento}
                        contain
                      />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
            <div className='mt-10'>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          </>
        ) : (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className='py-20 text-center'
          >
            <p className='text-muted-foreground'>
              No products found in this category
            </p>
          </motion.div>
        )}
      </section>
    </main>
  );
};

export default Shop;
