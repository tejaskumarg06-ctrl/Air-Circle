import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';

gsap.registerPlugin(ScrollTrigger);

interface AnimationOrderItem {
  segment: HTMLElement;
  originalIndex: number;
}

interface HomeHeroLandingScrollAnimationProps {
  locationName?: string;
  pm25?: number | null;
  isDemo?: boolean;
}

const HomeHeroLandingScrollAnimation: React.FC<HomeHeroLandingScrollAnimationProps> = ({
  locationName = 'New Delhi',
  pm25 = null,
  isDemo = false,
}) => {
  const animatedIconsRef = useRef<HTMLDivElement | null>(null);
  const heroHeaderRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const iconElementsRef = useRef<(HTMLDivElement | null)[]>([]);
  const textSegmentsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const placeholdersRef = useRef<(HTMLDivElement | null)[]>([]);
  const duplicateIconsRef = useRef<HTMLElement[] | null>(null);
  const textAnimationOrderRef = useRef<AnimationOrderItem[]>([]);

  const serviceImages: string[] = [
    'https://cdn.21st.dev/assets/mirror/f8/f8a665208089ab72a076a6fec99b87b0a2eff27222910b1c0f84c55a678922bb.jpg',
    'https://cdn.21st.dev/assets/mirror/c2/c24b150262627012397a710bb4bb0363713e6b2077f4239d7613775c02a114f3.jpg',
    'https://cdn.21st.dev/assets/mirror/e5/e512d6597891bf9dc5d258fe7341f58026a608b9c112391ae2e97fdf6766684c.jpg',
    'https://cdn.21st.dev/assets/mirror/7b/7bff08aa32639e6302c9d571dd1375824e95f775c389b6bb805b71a6bd213a62.jpg',
    'https://cdn.21st.dev/assets/mirror/a7/a7fabb46901e0e68f51fffae2888189110ffcaf2dd65b934987b501170da77ec.jpg',
  ];

  useEffect(() => {
    const textSegments = textSegmentsRef.current;
    const animationOrder: AnimationOrderItem[] = [];

    textSegments.forEach((segment, index) => {
      if (segment) animationOrder.push({ segment, originalIndex: index });
    });

    for (let i = animationOrder.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [animationOrder[i], animationOrder[j]] = [animationOrder[j], animationOrder[i]];
    }

    textAnimationOrderRef.current = animationOrder;

    const isMobile = window.innerWidth < 1000;
    const headerIconSize = isMobile ? 35 : 60;
    const currentIconSize = iconElementsRef.current[0]?.getBoundingClientRect().width || 1;
    const exactScale = headerIconSize / currentIconSize;

    const st = ScrollTrigger.create({
      trigger: heroSectionRef.current,
      start: 'top top',
      end: `+=${window.innerHeight * 8}px`,
      pin: true,
      pinSpacing: true,
      scrub: 1,
      onUpdate: (self) => {
        const progress = self.progress;

        textSegments.forEach((segment) => {
          if (segment) gsap.set(segment, { opacity: 0 });
        });

        if (progress < 0.3) {
          const moveProgress = progress / 0.3;
          const containerMoveY = -window.innerHeight * 0.3 * moveProgress;

          if (progress < 0.15) {
            const headerProgress = progress / 0.15;
            gsap.set(heroHeaderRef.current, {
              transform: `translateY(${-50 * headerProgress}px)`,
              opacity: 1 - headerProgress,
            });
          } else {
            gsap.set(heroHeaderRef.current, { transform: 'translateY(-50px)', opacity: 0 });
          }

          if (duplicateIconsRef.current) {
            duplicateIconsRef.current.forEach((d) => d.parentNode?.removeChild(d));
            duplicateIconsRef.current = null;
          }

          gsap.set(animatedIconsRef.current, { x: 0, y: containerMoveY, scale: 1, opacity: 1 });

          iconElementsRef.current.forEach((icon, index) => {
            if (icon) {
              const staggerDelay = index * 0.1;
              const iconProgress = gsap.utils.mapRange(
                staggerDelay,
                staggerDelay + 0.5,
                0,
                1,
                moveProgress
              );
              const clamped = Math.max(0, Math.min(1, iconProgress));
              gsap.set(icon, { x: 0, y: -containerMoveY * (1 - clamped) });
            }
          });
        } else if (progress < 0.6) {
          const scaleProgress = (progress - 0.3) / 0.3;

          gsap.set(heroHeaderRef.current, { transform: 'translateY(-50px)', opacity: 0 });
          if (heroSectionRef.current) heroSectionRef.current.style.backgroundColor = '#fafafa';

          if (duplicateIconsRef.current) {
            duplicateIconsRef.current.forEach((d) => d.parentNode?.removeChild(d));
            duplicateIconsRef.current = null;
          }

          const containerRect = animatedIconsRef.current!.getBoundingClientRect();
          const deltaX =
            (window.innerWidth / 2 - (containerRect.left + containerRect.width / 2)) *
            scaleProgress;
          const deltaY =
            (window.innerHeight / 2 - (containerRect.top + containerRect.height / 2)) *
            scaleProgress;

          gsap.set(animatedIconsRef.current, {
            x: deltaX,
            y: -window.innerHeight * 0.3 + deltaY,
            scale: 1 + (exactScale - 1) * scaleProgress,
            opacity: 1,
          });

          iconElementsRef.current.forEach((icon) => {
            if (icon) gsap.set(icon, { x: 0, y: 0 });
          });
        } else if (progress < 0.75) {
          const moveProgress = (progress - 0.6) / 0.15;

          gsap.set(heroHeaderRef.current, { transform: 'translateY(-50px)', opacity: 0 });
          if (heroSectionRef.current) heroSectionRef.current.style.backgroundColor = '#fafafa';

          const containerRect = animatedIconsRef.current!.getBoundingClientRect();
          const deltaX = window.innerWidth / 2 - (containerRect.left + containerRect.width / 2);
          const deltaY = window.innerHeight / 2 - (containerRect.top + containerRect.height / 2);

          gsap.set(animatedIconsRef.current, {
            x: deltaX,
            y: -window.innerHeight * 0.3 + deltaY,
            scale: exactScale,
            opacity: 0,
          });

          iconElementsRef.current.forEach((icon) => {
            if (icon) gsap.set(icon, { x: 0, y: 0 });
          });

          if (!duplicateIconsRef.current) {
            duplicateIconsRef.current = [];
            iconElementsRef.current.forEach((icon) => {
              if (icon) {
                const duplicate = icon.cloneNode(true) as HTMLElement;
                duplicate.className = 'duplicate-icon';
                Object.assign(duplicate.style, {
                  position: 'absolute',
                  width: headerIconSize + 'px',
                  height: headerIconSize + 'px',
                  zIndex: '50',
                });
                document.body.appendChild(duplicate);
                duplicateIconsRef.current!.push(duplicate);
              }
            });
          }

          duplicateIconsRef.current?.forEach((duplicate, index) => {
            if (index < placeholdersRef.current.length) {
              const iconRect = iconElementsRef.current[index]!.getBoundingClientRect();
              const startPageX = iconRect.left + iconRect.width / 2 + window.pageXOffset;
              const startPageY = iconRect.top + iconRect.height / 2 + window.pageYOffset;

              const targetRect = placeholdersRef.current[index]!.getBoundingClientRect();
              const targetPageX = targetRect.left + targetRect.width / 2 + window.pageXOffset;
              const targetPageY = targetRect.top + targetRect.height / 2 + window.pageYOffset;

              const moveX = targetPageX - startPageX;
              const moveY = targetPageY - startPageY;

              let currentX = 0;
              const currentY = moveProgress < 0.5 ? moveY * (moveProgress / 0.5) : moveY;
              if (moveProgress >= 0.5) currentX = moveX * ((moveProgress - 0.5) / 0.5);

              duplicate.style.left = startPageX + currentX - headerIconSize / 2 + 'px';
              duplicate.style.top = startPageY + currentY - headerIconSize / 2 + 'px';
              duplicate.style.opacity = '1';
              duplicate.style.display = 'flex';
            }
          });
        } else {
          gsap.set(heroHeaderRef.current, { transform: 'translateY(-100px)', opacity: 0 });
          if (heroSectionRef.current) heroSectionRef.current.style.backgroundColor = '#fafafa';
          gsap.set(animatedIconsRef.current, { opacity: 0 });

          duplicateIconsRef.current?.forEach((duplicate, index) => {
            if (index < placeholdersRef.current.length) {
              const targetRect = placeholdersRef.current[index]!.getBoundingClientRect();
              const targetPageX = targetRect.left + targetRect.width / 2 + window.pageXOffset;
              const targetPageY = targetRect.top + targetRect.height / 2 + window.pageYOffset;
              duplicate.style.left = targetPageX - headerIconSize / 2 + 'px';
              duplicate.style.top = targetPageY - headerIconSize / 2 + 'px';
              duplicate.style.opacity = '1';
              duplicate.style.display = 'flex';
            }
          });

          textAnimationOrderRef.current.forEach((item, randomIndex) => {
            const segStart = 0.75 + randomIndex * 0.03;
            const segProgress = gsap.utils.mapRange(segStart, segStart + 0.015, 0, 1, progress);
            gsap.set(item.segment, { opacity: Math.max(0, Math.min(1, segProgress)) });
          });
        }
      },
    });

    return () => {
      st.kill();
      duplicateIconsRef.current?.forEach((d) => d.parentNode?.removeChild(d));
      duplicateIconsRef.current = null;
    };
  }, []);

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#fafafa] shadow-sm">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;500;700&family=Inter:wght@400;500;600&display=swap');
        .premium-font { font-family: 'Space Grotesk', sans-serif; letter-spacing: -0.03em; }
        .hero-bg-swiper { position: absolute; inset: 0; width: 100% !important; height: 100% !important; }
        .hero-bg-swiper .swiper-wrapper, .hero-bg-swiper .swiper-slide { width: 100% !important; height: 100% !important; }
        .hero-bg-swiper .swiper-slide { opacity: 0 !important; transition: opacity 1.2s ease !important; }
        .hero-bg-swiper .swiper-slide-active { opacity: 1 !important; }
      `}</style>

      <section
        ref={heroSectionRef}
        className="hero premium-font relative flex h-[78vh] min-h-[520px] w-full flex-col items-center justify-center overflow-hidden bg-[#fafafa] px-4 text-[#141414] md:px-6"
      >
        <div
          ref={heroHeaderRef}
          className="absolute inset-0 h-full w-full will-change-transform"
          style={{ zIndex: 0 }}
        >
          <Swiper
            modules={[Autoplay, EffectFade]}
            effect="fade"
            autoplay={{ delay: 3200, disableOnInteraction: false }}
            loop
            speed={1200}
            className="hero-bg-swiper"
          >
            {serviceImages.map((src, i) => (
              <SwiperSlide key={i} style={{ position: 'relative', overflow: 'hidden' }}>
                <img
                  src={src}
                  alt={`AirCircle Environmental Slide ${i + 1}`}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 1,
                    background:
                      'linear-gradient(to bottom, rgba(250,250,250,0.52) 0%, rgba(250,250,250,0.28) 45%, rgba(250,250,250,0.82) 100%)',
                  }}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        <div className="relative z-10 mb-4 inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-1.5 text-xs font-semibold text-[#0D4F56] shadow-sm backdrop-blur">
          <span
            className={`h-2 w-2 rounded-full ${isDemo ? 'bg-amber-500' : 'animate-pulse bg-emerald-500'}`}
            aria-hidden="true"
          />
          {locationName} •{' '}
          {pm25 !== null && pm25 !== undefined
            ? `Model PM2.5: ${pm25.toFixed(1)} µg/m³`
            : 'Real-World Air Intelligence'}{' '}
          • Scroll to Reveal
        </div>

        <div
          ref={animatedIconsRef}
          className="animated-icons z-2 fixed bottom-10 left-1/2 flex w-[90%] -translate-x-1/2 items-center gap-1 will-change-transform md:left-37 md:w-[80%] md:translate-x-0"
        >
          {serviceImages.map((src, index) => (
            <div
              key={index}
              ref={(el) => {
                iconElementsRef.current[index] = el;
              }}
              className="animated-icon aspect-square flex-1 overflow-hidden rounded-sm bg-gray-100 will-change-transform"
            >
              <img
                src={src}
                alt={`Environmental Tile ${index + 1}`}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>

        <h1 className="animated-text relative z-10 max-w-[90vw] text-center text-[clamp(1.35rem,4.2vw,3.6rem)] font-medium leading-[1.3] text-[#141414] md:max-w-[80vw] md:leading-[1.2]">
          <span
            ref={(el) => {
              textSegmentsRef.current[0] = el;
            }}
            className="text-segment opacity-0"
          >
            Real-time air monitoring
          </span>
          <div
            ref={(el) => {
              placeholdersRef.current[0] = el;
            }}
            className="placeholder-icon invisible mx-1 inline-block h-8 w-8 align-middle will-change-transform md:-mt-1.5 md:h-14 md:w-14"
          />

          <span
            ref={(el) => {
              textSegmentsRef.current[1] = el;
            }}
            className="text-segment opacity-0"
          >
            tracks live pollutants
          </span>
          <div
            ref={(el) => {
              placeholdersRef.current[1] = el;
            }}
            className="placeholder-icon invisible mx-1 inline-block h-8 w-8 align-middle will-change-transform md:-mt-1.5 md:h-14 md:w-14"
          />

          <span
            ref={(el) => {
              textSegmentsRef.current[2] = el;
            }}
            className="text-segment opacity-0"
          >
            separating model forecasts
          </span>
          <div
            ref={(el) => {
              placeholdersRef.current[2] = el;
            }}
            className="placeholder-icon invisible mx-1 inline-block h-8 w-8 align-middle will-change-transform md:-mt-1.5 md:h-14 md:w-14"
          />

          <span
            ref={(el) => {
              textSegmentsRef.current[3] = el;
            }}
            className="text-segment opacity-0"
          >
            from CPCB observations
          </span>
          <div
            ref={(el) => {
              placeholdersRef.current[3] = el;
            }}
            className="placeholder-icon invisible mx-1 inline-block h-8 w-8 align-middle will-change-transform md:-mt-1.5 md:h-14 md:w-14"
          />

          <span
            ref={(el) => {
              textSegmentsRef.current[4] = el;
            }}
            className="text-segment opacity-0"
          >
            for
            <div
              ref={(el) => {
                placeholdersRef.current[4] = el;
              }}
              className="placeholder-icon invisible mx-1 inline-block h-8 w-8 align-middle will-change-transform md:-mt-1.5 md:h-14 md:w-14"
            />
            cleaner decisions.
          </span>
        </h1>
      </section>
    </div>
  );
};

export default HomeHeroLandingScrollAnimation;
