import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { getLinkAttributes } from '../lib/impactSequence';

export interface PodcastItem {
  id: 'lifeAh' | 'station0319';
  title: string;
  artworkSrc: string;
  artworkAlt: string;
  url: string;
}

interface PodcastGridProps {
  podcasts: PodcastItem[];
}

export const PodcastGrid: React.FC<PodcastGridProps> = ({ podcasts }) => {
  return (
    <section
      aria-labelledby="podcasts-heading"
      data-testid="podcasts-section"
      className="relative z-10 w-full"
    >
      {/* Section Header */}
      <div
        data-scroll-animate
        data-visible="false"
        className="scroll-slide-left mb-3.5 flex items-center justify-between border-[3px] border-black bg-white px-4 py-3 shadow-[5px_5px_0px_#000000]"
      >
        <h2
          id="podcasts-heading"
          className="font-display text-lg font-black tracking-tight text-black uppercase"
        >
          Podcasts
        </h2>
        <span className="font-mono text-xs font-bold tracking-widest text-black uppercase">
          Shows
        </span>
      </div>

      {/* Two side-by-side square-art podcast cards sliding in from left & right */}
      <div className="grid grid-cols-2 gap-3.5 md:gap-6">
        {podcasts.map((podcast, index) => {
          const linkAttrs = getLinkAttributes(podcast.url);
          const slideClass = index % 2 === 0 ? 'scroll-slide-left' : 'scroll-slide-right';

          return (
            <a
              key={podcast.id}
              {...linkAttrs}
              data-testid={`podcast-card-${podcast.id}`}
              data-scroll-animate
              data-visible="false"
              style={{ transitionDelay: `${index * 90}ms` }}
              className={`${slideClass} group flex flex-col overflow-hidden border-[3px] border-black bg-white text-black shadow-[5px_5px_0px_#000000] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_#000000] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black md:shadow-[7px_7px_0px_#000000]`}
            >
              {/* Square Podcast Cover Art */}
              <div className="relative aspect-square w-full overflow-hidden border-b-[3px] border-black bg-black">
                <img
                  src={podcast.artworkSrc}
                  alt={podcast.artworkAlt}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                />
              </div>

              {/* Bold Title + Listen CTA Bar */}
              <div className="flex flex-1 flex-col justify-between gap-3 bg-white p-3 md:gap-4 md:p-4">
                <h3 className="font-display text-[15px] leading-tight font-extrabold tracking-tight text-black md:text-lg">
                  {podcast.title}
                </h3>

                <span className="flex min-h-[48px] w-full items-center justify-between gap-1.5 border-2 border-black bg-black px-2.5 py-2 font-sans text-[11px] font-bold tracking-wide text-white uppercase transition-colors duration-150 group-hover:bg-white group-hover:text-black md:px-3.5 md:text-xs">
                  <span className="whitespace-nowrap">Listen</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
};
