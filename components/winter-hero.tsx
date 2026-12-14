import Link from "next/link";
import Image from "next/image";
import { UiIcon } from "./ui-icon";

export function WinterHero() {
  return (
    <section className="winter" aria-labelledby="winter-title">
      <div className="festoon" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => (
          <svg key={i} viewBox="0 0 240 58" preserveAspectRatio="none">
            <path
              d="M0 -2 Q120 60 240 -2"
              fill="none"
              stroke="#081818"
              strokeWidth="3"
            />
            {Array.from({ length: 9 }, (_, j) => {
              const x = 12 + j * 27,
                y = 124 * (x / 240) * (1 - x / 240) - 2;
              return (
                <g
                  key={j}
                  transform={`translate(${x} ${y}) rotate(${(x - 120) * 0.19})`}
                >
                  <path d="M-2 0h4v6h-4z" fill="#122122" />
                  <rect
                    x="-3.5"
                    y="5"
                    width="7"
                    height="10"
                    rx="3"
                    fill="currentColor"
                  />
                </g>
              );
            })}
          </svg>
        ))}
      </div>
      <div className="winter-inner page-shell">
        <div className="winter-copy">
          <h1 id="winter-title">
            Recursos para
            <br />
            Minecraft
          </h1>
          <form action="/recursos" role="search" className="summit-search">
            <UiIcon name="search" />
            <input
              name="q"
              type="search"
              maxLength={120}
              placeholder="Buscar packs, addons y texturas"
              aria-label="Buscar en recursos"
            />
            <button aria-label="Buscar recursos">
              <UiIcon name="arrow" />
            </button>
          </form>
          <div className="winter-actions">
            <Link href="/recursos">
              Ver catálogo <UiIcon name="arrow" />
            </Link>
            <Link href="/minecraft">
              Versiones <UiIcon name="cube" />
            </Link>
          </div>
        </div>
        <div className="village" aria-hidden="true">
          <svg
            className="holiday-pine"
            viewBox="0 0 120 156"
            shapeRendering="crispEdges"
          >
            <path fill="#583929" d="M52 116h16v34H52z" />
            {[0, 1, 2].map((i) => (
              <g
                key={i}
                transform={`translate(60 ${20 + i * 26}) scale(${0.66 + i * 0.17})`}
              >
                <path
                  fill="#105042"
                  d="M-8 0H8v12h10v12h10v12h11v12h12v14H-51V48h12V36h11V24h10V12h10z"
                />
                <path fill="#143931" d="M0 0H8v12h10v12h10v12h11v12h12v14H0z" />
                <path
                  fill="#ebf5ff"
                  d="M-51 48h14v6h24v-5H8v7h22v-6h21v12H-51z"
                />
                <path
                  fill="#ffcd69"
                  d="M-28 34h7v7h-7zM9 23h6v6H9zM25 42h6v6h-6z"
                />
                <path fill="#ec4946" d="M-7 16h7v7h-7zM5 37h8v8H5z" />
              </g>
            ))}
            <path
              fill="#ffda73"
              d="M56 0h8v8h9v6h-6v10h-5v-4h-5v4h-5V14h-6V8h10z"
            />
            <path fill="#c92934" d="M21 131h29v23H21z" />
            <path fill="#ffbc44" d="M32 131h6v23h-6zM19 130h33v5H19z" />
            <path fill="#db9736" d="M75 124h23v29H75z" />
            <path fill="#fff5d0" d="M84 124h5v29h-5zM73 124h27v5H73z" />
          </svg>
          <picture>
            <source
              media="(prefers-reduced-motion: reduce)"
              srcSet="/gorro.webp"
            />
            <Image
              src="/baile-67.webp"
              width={360}
              height={460}
              alt=""
              priority
              unoptimized
            />
          </picture>
        </div>
      </div>
    </section>
  );
}
