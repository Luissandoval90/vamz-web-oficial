"use client";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { groups } from "@/lib/catalog-groups";
import { UiIcon } from "@/components/ui-icon";

type SiteHeaderProps = {
  subtitle?: string;
  actions: { href: string; label: string; variant?: "default" | "primary" }[];
  extraContent?: ReactNode;
};

export function SiteHeader({ actions, extraContent }: SiteHeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => {
    setMega(false);
    setOpen(false);
  };
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open && !mega) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (mega) {
          setMega(false);
          trigger.current?.focus();
          return;
        }
        close();
        toggle.current?.focus();
      }
    };
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open, mega]);

  return (
    <header
      className="site-header"
      ref={header}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          close();
      }}
    >
      <div className="header-inner">
        <Link
          href="/"
          className="wordmark"
          aria-label="VAMZ, Minecraft & comunidad, inicio"
        >
          <svg className="peak-mark" viewBox="0 0 32 32" aria-hidden="true">
            <path
              fill="currentColor"
              d="M1 4h8v6h4v6h6v-6h4V4h8v9h-4v6h-4v6h-4v4h-6v-4H9v-6H5v-6H1z"
            />
            <path fill="#ffc77f" d="M13 3h6v7h-6z" />
          </svg>
          VAMZ
        </Link>
        <button
          ref={toggle}
          className="menu-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="site-navigation"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          onClick={() => (open ? close() : setOpen(true))}
        >
          <UiIcon name={open ? "close" : "menu"} />
        </button>
        <div
          className={`header-navigation ${open ? "is-open" : ""}`}
          id="site-navigation"
        >
          <nav className="primary-navigation" aria-label="Navegación principal">
            <Link
              href="/"
              aria-current={pathname === "/" ? "page" : undefined}
              onClick={close}
            >
              <UiIcon name="cabin" /> Inicio
            </Link>
            <button
              ref={trigger}
              className="mega-trigger"
              type="button"
              aria-expanded={mega}
              aria-controls="resource-menu"
              onClick={() => setMega(!mega)}
            >
              <UiIcon name="layers" /> Recursos <UiIcon name="chevron" />
            </button>
            <div id="resource-menu" hidden={!mega} className="mega-panel">
              <div className="mega-inner">
                <Link className="mega-intro" href="/recursos" onClick={close}>
                  <UiIcon name="grid" />
                  <strong>Todos los recursos</strong>
                  <UiIcon name="arrow" />
                </Link>
                <div className="mega-options">
                  {groups.slice(1).map(([key, name, icon]) => (
                    <Link
                      key={key}
                      href={"/recursos?type=" + key}
                      onClick={close}
                    >
                      <UiIcon name={icon} />
                      {name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <Link
              href="/minecraft"
              aria-current={pathname === "/minecraft" ? "page" : undefined}
              onClick={close}
            >
              <UiIcon name="cube" /> Versiones
            </Link>
            <Link href="/#comunidad" onClick={close}>
              <UiIcon name="message" /> Comunidad
            </Link>
          </nav>
          <nav className="site-actions" aria-label="Tu cuenta">
            {actions.map((action) => (
              <Link
                key={action.href}
                className={`action-button ${action.variant === "primary" ? "is-accent" : "is-text"}`}
                href={action.href}
                onClick={close}
              >
                {action.label}
                {action.variant === "primary" ? <UiIcon name="arrow" /> : null}
              </Link>
            ))}
            {extraContent}
          </nav>
        </div>
      </div>
    </header>
  );
}
