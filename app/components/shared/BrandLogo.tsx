import { cn } from "@/lib/utils";

/** Brands that ship an SVG mark in /public/brands. Others fall back to a monogram. */
const LOGOS = new Set([
  "nike",
  "adidas",
  "newbalance",
  "jordan",
  "puma",
  "reebok",
  "fila",
  "underarmour",
]);

export const brandKey = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]/g, "");

export const hasBrandLogo = (name: string) => LOGOS.has(brandKey(name));

interface BrandLogoProps {
  name: string;
  className?: string;
}

/** Paints the brand mark with currentColor so it can be tinted and animated. */
const BrandLogo = ({ name, className }: BrandLogoProps) => {
  const key = brandKey(name);

  if (!LOGOS.has(key)) {
    return (
      <span
        aria-hidden='true'
        className={cn(
          "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-[1.5px] border-current text-[0.6em] font-bold",
          className
        )}
      >
        {name.charAt(0).toUpperCase()}
      </span>
    );
  }

  return (
    <span
      aria-hidden='true'
      className={cn("inline-block h-7 w-7 shrink-0 bg-current", className)}
      style={{
        WebkitMask: `url(/brands/${key}.svg) center / contain no-repeat`,
        mask: `url(/brands/${key}.svg) center / contain no-repeat`,
      }}
    />
  );
};

export default BrandLogo;
