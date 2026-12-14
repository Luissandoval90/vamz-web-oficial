"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { UiIcon } from "./ui-icon";

export function WinterHero() {
  const [paused, setPaused] = useState(false);
  return (
    <section
      className="winter"
      aria-labelledby="winter-title"
      data-paused={paused}
    >
      <div className="village" aria-hidden="true">
        <Image
          src="/vamz-character.webp"
          alt=""
          width={230}
          height={498}
          priority
        />
        <div className="snow" />
      </div>
      <div className="winter-copy">
        <h1 id="winter-title">
          Navidad <br />
          en VAMZ
        </h1>
        <p>
          Packs, texturas y complementos para jugar en Minecraft estas fiestas.
        </p>
        <div className="winter-actions">
          <Link href="/recursos">
            <UiIcon name="gift" />
            Explorar recursos
          </Link>
          <Link href="/minecraft">
            <UiIcon name="cube" />
            Versiones
          </Link>
        </div>
      </div>
      <button
        className="snow-control"
        type="button"
        aria-label={paused ? "Reanudar nieve" : "Pausar nieve"}
        onClick={() => setPaused(!paused)}
      >
        <UiIcon name={paused ? "play" : "pause"} />
      </button>
    </section>
  );
}
