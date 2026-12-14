import Link from "next/link";
import Image from "next/image";
import { UiIcon } from "./ui-icon";

export function WinterHero() {
  return (
    <section className="winter" aria-labelledby="winter-title">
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
          <picture>
            <source
              media="(prefers-reduced-motion: reduce)"
              srcSet="/gorro.webp"
            />
            <Image
              src="/baile.webp"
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
