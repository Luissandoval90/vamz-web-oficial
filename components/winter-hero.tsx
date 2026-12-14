"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { UiIcon } from "./ui-icon";

export function WinterHero() {
  const [paused, setPaused] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(35);
  const [error, setError] = useState(false);
  async function toggleMusic() {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) return player.pause();
    setError(false);
    try {
      player.volume = volume / 100;
      await player.play();
    } catch (reason) {
      if (reason instanceof Error && reason.name === "AbortError") return;
      setError(true);
    }
  }
  return (
    <section
      className="winter"
      aria-labelledby="winter-title"
      data-paused={paused}
    >
      <div className="village" aria-hidden="true">
        <Image
          src="/vamz-dorado.webp"
          alt=""
          width={343}
          height={738}
          priority
        />
        <div className="snow" />
        <div className="snow-near" />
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
      <div className="carol">
        <audio
          ref={audio}
          loop
          preload="none"
          src="/cascabeles.mp3"
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => {
            setPlaying(false);
            setError(true);
          }}
        />
        <button
          type="button"
          onClick={toggleMusic}
          aria-label={playing ? "Pausar Cascabeles" : "Reproducir Cascabeles"}
        >
          <UiIcon name={playing ? "pause" : "play"} />
          {error ? "Reintentar" : "Cascabeles"}
        </button>
        <input
          type="range"
          aria-label="Volumen de Cascabeles"
          value={volume}
          onChange={(event) => {
            const value = event.currentTarget.valueAsNumber;
            setVolume(value);
            if (audio.current) audio.current.volume = value / 100;
          }}
        />
      </div>
      <button
        className="snow-control"
        type="button"
        aria-label={paused ? "Reanudar nieve" : "Pausar nieve"}
        onClick={() => setPaused(!paused)}
      >
        <UiIcon name="snowflake" />
      </button>
    </section>
  );
}
