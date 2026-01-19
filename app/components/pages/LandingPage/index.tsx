import React from "react";
import Hero from "./Hero";
import BrandMarquee from "./BrandMarquee";
import Featured from "./Featured";
import WhyPalmKicks from "./WhyPalmKicks";
import Collections from "./Collections";

const LandingPageComponent = () => {
  return (
    <main className='min-h-screen'>
      <Hero />
      <BrandMarquee />
      <Featured />
      <Collections />
      <WhyPalmKicks />
    </main>
  );
};

export default LandingPageComponent;
