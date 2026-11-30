'use client';

import { useScroll, useTransform, motion, type MotionValue } from 'motion/react';
import React, { useRef, forwardRef } from 'react';

interface SectionProps {
  scrollYProgress: MotionValue<number>;
}

const Section1: React.FC<SectionProps> = ({ scrollYProgress }) => {
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.8]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, -5]);
  return (
    <motion.section
      style={{ scale, rotate }}
      className="sticky top-0 flex h-[70vh] min-h-[420px] flex-col items-center justify-center rounded-2xl bg-gradient-to-t from-[#ebebeb] to-[#dadada] font-semibold text-black"
    >
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:54px_54px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

      <h2 className="relative z-10 px-8 text-center text-4xl font-semibold leading-[120%] tracking-tight sm:text-6xl">
        AirCircle Clean-Air Intelligence <br /> Scroll to Explore 👇
      </h2>
      <p className="relative z-10 mt-4 max-w-xl px-6 text-center text-sm font-normal text-slate-700 sm:text-base">
        Don&apos;t just check the air. Turn trustworthy pollution data into daily household routines and community action.
      </p>
    </motion.section>
  );
};

const Section2: React.FC<SectionProps> = ({ scrollYProgress }) => {
  const scale = useTransform(scrollYProgress, [0, 1], [0.8, 1]);
  const rotate = useTransform(scrollYProgress, [0, 1], [5, 0]);

  return (
    <motion.section
      style={{ scale, rotate }}
      className="relative min-h-[70vh] rounded-2xl bg-gradient-to-t from-[#06060e] to-[#1a1919] px-6 py-10 text-white"
    >
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:54px_54px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      <article className="container relative z-10 mx-auto">
        <h2 className="py-6 text-3xl font-semibold leading-[110%] tracking-tight sm:text-5xl">
          From Live Air Data to <br /> Coordinated Community Action
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <img
            src="https://cdn.21st.dev/assets/mirror/ee/eefac89b8a260db8f9246a9edd3258adc8b3935e43e1d0dbb9df16b07a16861c.jpg"
            alt="Urban skyline atmosphere"
            className="h-44 w-full rounded-md object-cover sm:h-60"
          />
          <img
            src="https://cdn.21st.dev/assets/mirror/50/50100b94be1d247209e4a947955830d725b505cdee74462345bbe9c39b4d8969.jpg"
            alt="City environment vista"
            className="h-44 w-full rounded-md object-cover sm:h-60"
          />
          <img
            src="https://cdn.21st.dev/assets/mirror/c7/c7e8e3c5100b589f06ddd1ff6d78099567f9d19a29fc691063b46178ee5b9360.jpg"
            alt="Green community canopy"
            className="h-44 w-full rounded-md object-cover sm:h-60"
          />
          <img
            src="https://cdn.21st.dev/assets/mirror/4c/4c20f5c4c21108dac84be488438364890e1bb2eb297a8531539c2a4aa1eecd20.jpg"
            alt="Clean-air outdoor horizon"
            className="h-44 w-full rounded-md object-cover sm:h-60"
          />
        </div>
      </article>
    </motion.section>
  );
};

const HeroScrollAnimation = forwardRef<HTMLDivElement>((_props, _ref) => {
  const container = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ['start start', 'end end'],
  });

  return (
    <div ref={container} className="relative overflow-clip rounded-2xl bg-black p-2">
      <Section1 scrollYProgress={scrollYProgress} />
      <Section2 scrollYProgress={scrollYProgress} />
      <footer className="group bg-[#06060e] pt-6">
        <p className="translate-y-6 bg-gradient-to-r from-gray-400 to-gray-800 bg-clip-text text-center text-5xl font-semibold uppercase leading-[100%] text-transparent transition-all ease-linear sm:text-7xl">
          AirCircle
        </p>
        <div className="relative z-10 grid h-16 place-content-center rounded-tl-full rounded-tr-full bg-black text-sm text-white" />
      </footer>
    </div>
  );
});

HeroScrollAnimation.displayName = 'HeroScrollAnimation';

export default HeroScrollAnimation;
