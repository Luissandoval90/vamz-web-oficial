"use client";
import {
  getSocialLinkDisplayName,
  getSocialLinkAccent,
  getSocialLinkHandle,
} from "@/lib/social-links";
import { SocialLinkIcon } from "./social-link-icon";
import { UiIcon } from "./ui-icon";

export function NetworkLink({
  platform,
  url,
}: {
  platform: string;
  url: string;
}) {
  const accent = getSocialLinkAccent(platform);
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        if (
          e.detail === 0 &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          e.currentTarget.querySelector(".ink")?.animate(
            [
              { clipPath: "circle(0%)", opacity: 1 },
              { clipPath: "circle(100%)", opacity: 0 },
            ],
            { duration: 550 },
          );
        }
      }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const box = e.currentTarget.getBoundingClientRect();
        const origin =
          e.clientX - box.left + "px " + (e.clientY - box.top) + "px";
        e.currentTarget.querySelector(".ink")?.animate(
          [
            { clipPath: "circle(0% at " + origin + ")", opacity: 0.95 },
            {
              clipPath: "circle(145% at " + origin + ")",
              opacity: 0.55,
              offset: 0.72,
            },
            { clipPath: "circle(145% at " + origin + ")", opacity: 0 },
          ],
          { duration: 620, easing: "ease-out" },
        );
      }}
    >
      <span className="ink" style={{ background: accent }} />
      <span
        className="network-icon"
        style={{ background: accent }}
        data-network={platform.toLowerCase()}
      >
        <SocialLinkIcon platform={platform} />
      </span>
      <span className="network-label">
        <strong>{getSocialLinkDisplayName(platform)}</strong>
        <small>{getSocialLinkHandle(url)}</small>
      </span>
      <UiIcon name="external" />
    </a>
  );
}
