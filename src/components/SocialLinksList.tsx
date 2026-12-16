import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { getLinkAttributes } from '../lib/impactSequence';

export interface SocialLinkItem {
  id: string;
  label: string;
  url: string;
}

interface SocialLinksListProps {
  links: SocialLinkItem[];
}

export const SocialLinksList: React.FC<SocialLinksListProps> = ({ links }) => {
  return (
    <section
      aria-labelledby="connect-heading"
      data-testid="social-links-section"
      className="relative z-10 w-full"
    >
      {/* Section Header */}
      <div
        data-scroll-animate
        data-visible="false"
        className="scroll-slide-right mb-3.5 flex items-center justify-between border-[3px] border-black bg-black px-4 py-3 text-white shadow-[5px_5px_0px_#ffffff]"
      >
        <h2
          id="connect-heading"
          className="font-display text-lg font-black tracking-tight text-white uppercase"
        >
          Links
        </h2>
        <span className="font-mono text-xs font-bold tracking-widest text-white uppercase">
          Tap to open
        </span>
      </div>

      {/* Vertical stack of thumb-friendly chessboard-styled redirect buttons sliding in from alternating sides */}
      <ul className="flex flex-col gap-3 md:gap-3.5">
        {links.map((item, index) => {
          const linkAttrs = getLinkAttributes(item.url);
          const isEven = index % 2 === 0;
          const slideClass = isEven ? 'scroll-slide-left' : 'scroll-slide-right';

          return (
            <li key={item.id}>
              <a
                {...linkAttrs}
                data-testid={`social-link-${item.id}`}
                data-scroll-animate
                data-visible="false"
                style={{ transitionDelay: `${index * 45}ms` }}
                className={`${slideClass} group flex min-h-[60px] w-full items-center justify-between border-[3px] border-black bg-white px-4 py-3 text-black shadow-[5px_5px_0px_#000000] hover:bg-black hover:text-white active:translate-x-0.5 active:translate-y-0.5 active:bg-black active:text-white active:shadow-[2px_2px_0px_#000000] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black md:min-h-[64px] md:px-5 md:shadow-[6px_6px_0px_#000000]`}
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  {/* Small chessboard square index marker */}
                  <span
                    aria-hidden="true"
                    className={`flex h-7 w-7 shrink-0 items-center justify-center border-2 border-black font-mono text-xs font-bold tabular-nums transition-colors duration-150 ${
                      isEven
                        ? 'bg-black text-white group-hover:border-white group-hover:bg-white group-hover:text-black'
                        : 'bg-white text-black group-hover:border-white group-hover:bg-black group-hover:text-white'
                    }`}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <span className="truncate font-display text-base font-extrabold tracking-tight md:text-lg">
                    {item.label}
                  </span>
                </div>

                <span className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-black bg-white text-black transition-colors duration-150 group-hover:border-white group-hover:bg-white group-hover:text-black">
                  <ArrowUpRight className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
