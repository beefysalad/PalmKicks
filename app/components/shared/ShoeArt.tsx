import { cn } from "@/lib/utils";
import BrandLogo from "./BrandLogo";

interface ShoeArtProps {
  className?: string;
  /** Brand whose mark is printed on the shoe's side panel. */
  logo?: string;
}

/** Decorative sneaker silhouette; colour comes from the parent's text colour. */
const ShoeArt = ({ className, logo }: ShoeArtProps) => (
  <div className={cn("relative w-full", className)}>
    <svg aria-hidden='true' viewBox='0 0 200 110' fill='none' className='w-full'>
      <path
        d='M10 76c0-14 10-20 22-22l26-4c8-12 20-22 34-24 8 12 20 22 38 26l38 8c14 4 22 12 22 22v8H10Z'
        fill='currentColor'
        opacity='.94'
      />
      <path
        d='M10 84h180v10c0 3-2 5-5 5H15c-3 0-5-2-5-5Z'
        fill='#fafafa'
        opacity='.9'
      />
      <path
        d='M92 28l10 10M104 36l10 10M118 42l10 8'
        stroke='#0a0a0a'
        strokeOpacity='.45'
        strokeWidth='3'
        strokeLinecap='round'
      />
    </svg>
    {logo && (
      <BrandLogo
        name={logo}
        className='absolute left-[34%] top-[46%] h-[26%] w-[32%] text-[#0a0a0a]/80 [mask-position:center]'
      />
    )}
  </div>
);

export default ShoeArt;
