import { useRef, type ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { CommunityAction, CommunityDashboardResponse } from '../../../shared/types';

interface CommunityTextParallaxProps {
  locationName: string;
  dashboard: CommunityDashboardResponse | null;
  onSelectType: (type: 'school' | 'apartment' | 'family') => void;
}

const IMG_PADDING = 12;

export function CommunityTextParallax({
  locationName,
  dashboard,
  onSelectType,
}: CommunityTextParallaxProps) {
  const communities = dashboard?.communities ?? [];
  const actions: CommunityAction[] = dashboard?.actions ?? [];

  const getStats = (type: 'school' | 'apartment' | 'family') => {
    const typeComms = communities.filter((c) => c.type === type);
    const ids = new Set(typeComms.map((c) => c.id));
    const typeActions = actions.filter((a) => ids.has(a.communityId));
    return {
      members: typeComms.reduce((s, c) => s + c.memberCount, 0),
      participants: typeActions.reduce((s, a) => s + a.participantsCount, 0),
      completed: typeActions.reduce((s, a) => s + a.completedCount, 0),
      campaigns: typeActions.length,
    };
  };

  const school = getStats('school');
  const apartment = getStats('apartment');
  const family = getStats('family');

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <TextParallaxContent
        imgUrl="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=80"
        subheading={`Schools in ${locationName}`}
        heading="Protect Every Campus Breath."
      >
        <SectionDetails
          title="Coordinated school alerts & indoor PT"
          description={`Connect ${school.members} school community members across ${school.campaigns} active campaigns. ${school.participants} participants have joined and ${school.completed} actions are completed to shift outdoor assemblies indoors when pollution rises.`}
          ctaLabel="Filter School Actions"
          onAction={() => onSelectType('school')}
        />
      </TextParallaxContent>

      <TextParallaxContent
        imgUrl="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1600&q=80"
        subheading="Residential & Apartment RWAs"
        heading="Zero Idling. Shared Rides."
      >
        <SectionDetails
          title="Neighbourhood clean-air commitments"
          description={`${apartment.members} apartment residents are coordinating ${apartment.campaigns} campaigns—including morning metro carpools and zero leaf-burning pledges (${apartment.participants} participants, ${apartment.completed} completed).`}
          ctaLabel="Filter Apartment Actions"
          onAction={() => onSelectType('apartment')}
        />
      </TextParallaxContent>

      <TextParallaxContent
        imgUrl="https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1600&q=80"
        subheading="Family Clean-Air Circles"
        heading="Daily Care, Together."
      >
        <SectionDetails
          title="Shared household air checks"
          description={`${family.members} family circle members stay aligned before morning walks and school commutes, turning verified ${locationName} air readings into calm daily habits (${family.completed} actions completed).`}
          ctaLabel="Filter Family Actions"
          onAction={() => onSelectType('family')}
        />
      </TextParallaxContent>
    </div>
  );
}

function TextParallaxContent({
  imgUrl,
  subheading,
  heading,
  children,
}: {
  imgUrl: string;
  subheading: string;
  heading: string;
  children: ReactNode;
}) {
  return (
    <div style={{ paddingLeft: IMG_PADDING, paddingRight: IMG_PADDING }}>
      <div className="relative h-[95vh] min-h-[520px]">
        <StickyImage imgUrl={imgUrl} />
        <OverlayCopy heading={heading} subheading={subheading} />
      </div>
      {children}
    </div>
  );
}

function StickyImage({ imgUrl }: { imgUrl: string }) {
  const targetRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['end end', 'end start'],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.85]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);

  return (
    <motion.div
      style={{
        backgroundImage: `url(${imgUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        height: `calc(72vh - ${IMG_PADDING * 2}px)`,
        top: IMG_PADDING + 56,
        scale,
        opacity,
        filter: 'brightness(1.18) saturate(1.12)',
      }}
      ref={targetRef}
      className="sticky z-0 overflow-hidden rounded-3xl"
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/15 to-black/10"
        style={{ opacity }}
      />
    </motion.div>
  );
}

function OverlayCopy({
  subheading,
  heading,
}: {
  subheading: string;
  heading: string;
}) {
  const targetRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [180, -180]);
  const opacity = useTransform(scrollYProgress, [0.2, 0.5, 0.8], [0, 1, 0]);

  return (
    <motion.div
      style={{ y, opacity }}
      ref={targetRef}
      className="pointer-events-none absolute left-0 top-0 z-10 flex h-[72vh] w-full flex-col items-center justify-center px-6 text-white"
    >
      <p className="mb-2 rounded-full bg-black/35 px-4 py-1 text-center text-base font-medium text-white backdrop-blur-sm md:mb-3 md:text-xl">
        {subheading}
      </p>
      <p
        className="text-center text-3xl font-bold tracking-tight text-white md:text-6xl"
        style={{ textShadow: '0 4px 24px rgba(0,0,0,0.55)' }}
      >
        {heading}
      </p>
    </motion.div>
  );
}

function SectionDetails({
  title,
  description,
  ctaLabel,
  onAction,
}: {
  title: string;
  description: string;
  ctaLabel: string;
  onAction: () => void;
}) {
  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 pb-16 pt-8 md:grid-cols-12">
      <h3 className="col-span-1 text-2xl font-bold text-[#0F292E] md:col-span-4">
        {title}
      </h3>
      <div className="col-span-1 md:col-span-8">
        <p className="mb-5 text-sm leading-relaxed text-[#526D73] md:text-base">
          {description}
        </p>
        <motion.button
          type="button"
          whileHover={{ scale: 1.03, y: -1 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 520, damping: 28, mass: 0.75 }}
          onClick={onAction}
          className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-6 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-neutral-800"
        >
          {ctaLabel}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </motion.button>
      </div>
    </div>
  );
}
