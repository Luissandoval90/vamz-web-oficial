import Link from "next/link";
import Image from "next/image";
import { UiIcon } from "./ui-icon";

export function WinterHero() {
  return (
    <section className="winter" aria-labelledby="winter-title">
      <div className="winter-inner page-shell">
        <div className="winter-copy">
          <h1 id="winter-title">VAMZ</h1>
          <p>Recursos para Minecraft</p>
          <div className="winter-actions">
            <Link href="/recursos">
              <UiIcon name="layers" />
              Explorar recursos
            </Link>
            <Link href="/minecraft">
              Versiones <UiIcon name="chevron" />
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
      <div className="snowfall" aria-hidden="true">
        {Array.from({ length: 42 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 47) % 101) + "%",
              animationDelay: -((i * 3.71) % 13) + "s",
              animationDuration: 7 + (i % 8) + "s",
              fontSize: 9 + ((i * 7) % 14) + "px",
            }}
          >
            {i % 3 === 0 ? <UiIcon name="snowflake" /> : null}
          </i>
        ))}
      </div>
    </section>
  );
}
