import { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useScroll,
  useTransform,
} from 'framer-motion';
import { CheckCircle2, FlameKindling, Home, Wind } from 'lucide-react';
import type { IndoorChecklistItem } from '../../../shared/types';

interface SmoothScrollHeroProps {
  isElevated: boolean;
  airBasis: string;
  items: IndoorChecklistItem[];
  completedCount: number;
}

const HERO_HEIGHT = 1100;

export function SmoothScrollHero({
  isElevated,
  airBasis,
  items,
  completedCount,
}: SmoothScrollHeroProps) {
  const sectionRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={sectionRef}
      className="relative w-full overflow-x-clip rounded-2xl border border-slate-200 bg-zinc-950 text-zinc-50 shadow-sm"
    >
      {/* Top sticky clip-path & parallax hero */}
      <HeroStage isElevated={isElevated} airBasis={airBasis} completedCount={completedCount} totalCount={items.length} />

      {/* WhileInView Indoor Protocol Timeline grounded in live AirCircle data */}
      <IndoorProtocolSchedule items={items} isElevated={isElevated} />
    </div>
  );
}

function HeroStage({
  isElevated,
  airBasis,
  completedCount,
  totalCount,
}: {
  isElevated: boolean;
  airBasis: string;
  completedCount: number;
  totalCount: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const clip1 = useTransform(scrollYProgress, [0, 0.85], [22, 0]);
  const clip2 = useTransform(scrollYProgress, [0, 0.85], [78, 100]);
  const clipPath = useMotionTemplate`polygon(${clip1}% ${clip1}%, ${clip2}% ${clip1}%, ${clip2}% ${clip2}%, ${clip1}% ${clip2}%)`;

  const backgroundSize = useTransform(scrollYProgress, [0, 1], ['155%', '100%']);
  const opacity = useTransform(scrollYProgress, [0.75, 1], [1, 0.25]);

  return (
    <div
      ref={containerRef}
      style={{ height: `calc(${HERO_HEIGHT}px + 55vh)` }}
      className="relative w-full"
    >
      {/* Sticky center expanding window */}
      <div className="sticky top-14 flex h-[62vh] min-h-[420px] w-full items-center justify-center overflow-hidden">
        <motion.div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            clipPath,
            backgroundSize,
            opacity,
            backgroundImage:
              'url(https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-zinc-950/65 via-zinc-950/35 to-zinc-950/90"
        />

        <div className="relative z-10 mx-auto max-w-2xl px-6 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-zinc-950/70 px-3.5 py-1 text-xs font-semibold text-teal-200 backdrop-blur">
            <span
              className={`h-2 w-2 rounded-full ${
                isElevated ? 'animate-pulse bg-amber-400' : 'bg-emerald-400'
              }`}
              aria-hidden="true"
            />
            {isElevated ? 'Elevated Outdoor Pollution — Protect Indoors' : 'Indoor Air Preventive Routine'}
          </span>
          <h3 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Clean Air Begins Inside Your Home
          </h3>
          <p className="mt-3 text-sm text-zinc-200 sm:text-base">
            Grounded in NCDC public-health guidance • {completedCount} of {totalCount} daily actions completed
          </p>
          <p className="mt-1.5 text-xs text-teal-200/90">Data basis: {airBasis}</p>
        </div>
      </div>

      {/* Parallax Floating Cards */}
      <div className="relative z-20 mx-auto max-w-5xl space-y-24 px-4 pb-24 pt-10 sm:px-8">
        <ParallaxCard
          start={-80}
          end={60}
          align="left"
          badge="Smoke Control"
          title="Zero Indoor Combustion"
          detail="Avoid incense, agarbatti, dhoop, and mosquito coils to prevent indoor PM2.5 spikes."
          icon={<FlameKindling className="h-4 w-4 text-amber-300" aria-hidden="true" />}
          img="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80"
        />
        <ParallaxCard
          start={60}
          end={-90}
          align="right"
          badge="Kitchen & Cleaning"
          title="Exhaust & Damp Mopping"
          detail="Run kitchen exhaust during cooking and damp-mop floors instead of dry sweeping."
          icon={<Home className="h-4 w-4 text-teal-300" aria-hidden="true" />}
          img="https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80"
        />
        <ParallaxCard
          start={-40}
          end={40}
          align="center"
          badge="Smart Ventilation"
          title={isElevated ? 'Keep Peak Windows Sealed' : 'Ventilate Mid-Afternoon'}
          detail={
            isElevated
              ? 'Outdoor readings are elevated—delay cross-ventilation until concentrations ease.'
              : 'Open windows briefly only when local traffic and outdoor readings are lower.'
          }
          icon={<Wind className="h-4 w-4 text-emerald-300" aria-hidden="true" />}
          img="https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80"
        />
      </div>

      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-b from-zinc-950/0 to-zinc-950" />
    </div>
  );
}

function ParallaxCard({
  start,
  end,
  align,
  badge,
  title,
  detail,
  icon,
  img,
}: {
  start: number;
  end: number;
  align: 'left' | 'right' | 'center';
  badge: string;
  title: string;
  detail: string;
  icon: React.ReactNode;
  img: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: [`${start}px end`, `end ${end * -1}px`],
  });

  const opacity = useTransform(scrollYProgress, [0.75, 1], [1, 0.25]);
  const scale = useTransform(scrollYProgress, [0.75, 1], [1, 0.9]);
  const y = useTransform(scrollYProgress, [0, 1], [start, end]);
  const transform = useMotionTemplate`translateY(${y}px) scale(${scale})`;

  const alignClass =
    align === 'left'
      ? 'mr-auto max-w-sm'
      : align === 'right'
        ? 'ml-auto max-w-sm'
        : 'mx-auto max-w-md';

  return (
    <motion.div
      ref={ref}
      style={{ transform, opacity }}
      className={`${alignClass} overflow-hidden rounded-2xl border border-white/15 bg-zinc-900/90 shadow-2xl backdrop-blur`}
    >
      <img src={img} alt={title} className="h-40 w-full object-cover opacity-85" />
      <div className="p-4">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-300">
          {icon}
          {badge}
        </div>
        <h4 className="mt-1 text-base font-bold text-white">{title}</h4>
        <p className="mt-1 text-xs leading-relaxed text-zinc-300">{detail}</p>
      </div>
    </motion.div>
  );
}

function IndoorProtocolSchedule({
  items,
  isElevated,
}: {
  items: IndoorChecklistItem[];
  isElevated: boolean;
}) {
  return (
    <section className="mx-auto max-w-5xl px-4 pb-12 pt-4 text-white sm:px-8">
      <motion.div
        initial={{ y: 32, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ ease: 'easeInOut', duration: 0.65 }}
        className="mb-6 flex flex-wrap items-end justify-between gap-2"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-300">
            NCDC Household Air Schedule
          </p>
          <h3 className="mt-1 text-2xl font-black uppercase tracking-tight text-zinc-50 sm:text-3xl">
            {isElevated ? 'High-Attention Indoor Protocol' : 'Daily Indoor Air Protocol'}
          </h3>
        </div>
        <span className="text-xs text-zinc-400">
          Scroll-synced checklist preview ({items.filter((i) => i.completed).length}/{items.length} done)
        </span>
      </motion.div>

      <div className="divide-y divide-zinc-800">
        {items.map((item) => (
          <motion.div
            key={item.id}
            initial={{ y: 32, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ ease: 'easeInOut', duration: 0.55 }}
            className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
          >
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-zinc-50">
                {item.completed && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                )}
                {item.title}
              </p>
              <p className="mt-0.5 text-xs uppercase tracking-wider text-zinc-400">
                {item.category} • {item.sourceReference}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-teal-300 sm:text-right">
              <span>{item.reminderLabel}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
