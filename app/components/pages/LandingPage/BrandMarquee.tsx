"use client";

import BrandLogo from "../../shared/BrandLogo";

const brands = [
  "Nike",
  "Adidas",
  "New Balance",
  "Converse",
  "Vans",
  "Jordan",
  "Puma",
  "Reebok",
  "On Cloud",
];

const BrandMarquee = () => {
  return (
    <section
      aria-label='Brands we carry'
      className='group border-y border-border/40 bg-secondary/10 py-7'
    >
      <div className='relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]'>
        <div className='animate-marquee-slow flex w-max gap-[72px] group-hover:[animation-play-state:paused]'>
          {[...brands, ...brands, ...brands, ...brands].map((brand, index) => (
            <div
              key={index}
              aria-hidden={index >= brands.length}
              className='flex items-center gap-3 whitespace-nowrap text-muted-foreground/60 transition-all duration-500 hover:-translate-y-1 hover:scale-105 hover:text-foreground'
            >
              <BrandLogo name={brand} className='h-[30px] w-[30px]' />
              <span className='text-2xl font-bold tracking-wider'>{brand}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BrandMarquee;
