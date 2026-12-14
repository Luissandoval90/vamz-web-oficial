"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import type { CatalogResource as Item } from "./resource-catalog";
import { UiIcon } from "./ui-icon";
import { ResourceThumb } from "./resource-thumb";
import { resourceGroup } from "@/lib/catalog-groups";
import { formatBytes } from "@/lib/resource-utils";
import { runOrbit } from "./orbit-motion";

const colors = [
  "#ed642b",
  "#194a3b",
  "#f7cf46",
  "#214dbc",
  "#c5b6ea",
  "#ec4865",
  "#e7ddc1",
  "#272520",
  "#cad965",
  "#a8caee",
  "#be3420",
  "#f8ae40",
];
const title = (r: Item) => r.title?.trim() || r.filename;
const group = (r: Item) => resourceGroup(r).replace(" y archivos", "");
const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const key = "vamz:shelf:v1";
function highlight(s: string, q: string) {
  const i = norm(s).indexOf(q);
  return !q || i < 0 ? (
    s
  ) : (
    <>
      {s.slice(0, i)}
      <mark>{s.slice(i, i + q.length)}</mark>
      {s.slice(i + q.length)}
    </>
  );
}
export function OrbitRoom({ resources: all }: { resources: Item[] }) {
  const stage = useRef<HTMLDivElement>(null),
    room = useRef<HTMLElement>(null),
    input = useRef<HTMLInputElement>(null),
    shelf = useRef<HTMLButtonElement>(null),
    close = useRef<HTMLButtonElement>(null);
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState(""),
    [grid, setGrid] = useState(false),
    [selected, pick] = useState<Item | null>(null),
    [closed, setClosed] = useState(false),
    [popup, setPopup] = useState(""),
    [saved, save] = useState<string[]>([]),
    [cursor, move] = useState(0),
    [mini, setMini] = useState(0),
    [message, notify] = useState(""),
    [offset, setOffset] = useState(0);
  const q = norm(query.trim()),
    matches = all.filter(
      (r) =>
        (!filter || group(r) === filter) &&
        norm([title(r), r.author, group(r)].join(" ")).includes(q),
    );
  const visible = matches.slice(offset, offset + 12);
  const collection = all.filter((r) => saved.includes(r.id)),
    stored = selected && saved.includes(selected.id);
  const results = popup === "shelf" ? collection : matches;
  const categories = Array.from(new Set(all.map(group)));
  useEffect(() => {
    try {
      const list = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(list))
        save(list.filter((id) => typeof id === "string"));
    } catch {}
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const flip = setInterval(() => {
      if (
        !motion.matches &&
        !document.hidden &&
        room.current!.getBoundingClientRect().bottom > 0
      )
        setMini((i) => (i + 1) % all.length);
    }, 2600);
    const stop = runOrbit(stage.current!, notify);
    function outside(e: Event) {
      if (!(e.target as Element).closest(".orb-tools")) setPopup("");
    }
    document.addEventListener("pointerdown", outside);
    return () => {
      clearInterval(flip);
      stop();
      document.removeEventListener("pointerdown", outside);
    };
  }, [all]);
  useEffect(() => {
    const timer = setTimeout(() => notify(""), 1700);
    return () => clearTimeout(timer);
  }, [message]);
  function open(r: Item) {
    pick(r);
    setClosed(false);
    setPopup("");
    requestAnimationFrame(() => close.current?.focus({ preventScroll: true }));
  }
  function back() {
    pick(null);
    setPopup("");
    requestAnimationFrame(() =>
      stage.current
        ?.querySelector<HTMLButtonElement>("[data-active=true]")
        ?.focus({ preventScroll: true }),
    );
  }
  function next(d: number) {
    const list = selected && matches.includes(selected) ? matches : all;
    const index = (list.indexOf(selected!) + d + list.length) % list.length;
    if (list === matches) setOffset(Math.floor(index / 12) * 12);
    open(list[index]);
  }
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") {
        if (popup) setPopup("");
        else if (selected) back();
        else input.current?.blur();
        return;
      }
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      if (e.key === "/" && !selected) {
        e.preventDefault();
        input.current?.focus();
      }
      if (selected && room.current?.contains(e.target as Node) && !popup) {
        if (e.key === "ArrowRight") next(1);
        if (e.key === "ArrowLeft") next(-1);
      }
    }
    document.addEventListener("keydown", keys);
    return () => document.removeEventListener("keydown", keys);
  });
  function toggle() {
    if (!selected) return;
    const list = stored
      ? saved.filter((id) => id !== selected.id)
      : [...saved, selected.id];
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch {
      notify("El navegador no permite guardar");
      return;
    }
    save(list);
    if (stored || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const origin = stage.current!.querySelector<HTMLElement>(
        "[aria-pressed=true]",
      )!,
      to = shelf.current!;
    const a = origin.getBoundingClientRect(),
      b = to.getBoundingClientRect();
    const cover = origin
      .querySelector(".orb-face")!
      .cloneNode(true) as HTMLElement;
    cover.style.cssText =
      "position:fixed;inset:auto;pointer-events:none;z-index:9999;width:72px;height:96px;--w:72px;background:" +
      origin.style.getPropertyValue("--cover") +
      ";color:" +
      origin.style.color +
      ";left:" +
      a.left +
      "px;top:" +
      a.top +
      "px";
    document.body.append(cover);
    const x = b.left + b.width / 2 - a.left - 36,
      y = b.top - a.top - 28;
    cover.animate(
      [
        { transform: "scale(1)" },
        {
          transform:
            "translate(" +
            x * 0.52 +
            "px," +
            (y * 0.5 - 100) +
            "px) rotate(25deg)",
        },
        {
          transform:
            "translate(" + x + "px," + y + "px) scale(.08) rotate(-15deg)",
        },
      ],
      { duration: 900, easing: "ease-in-out" },
    ).onfinish = () => {
      cover.remove();
      to.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.13)" },
          { transform: "scale(1)" },
        ],
        320,
      );
    };
  }
  return (
    <section
      ref={room}
      className={
        "orb" + (grid ? " is-grid" : "") + (selected ? " is-reading" : "")
      }
      aria-label="Biblioteca de VAMZ"
    >
      <div
        className="orb-tools"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setPopup("");
        }}
      >
        {selected ? (
          <button
            className="orb-dark"
            ref={close}
            onClick={back}
            aria-label="Volver a la biblioteca"
          >
            <UiIcon name="close" />
          </button>
        ) : (
          <>
            <div className="orb-stat">
              <picture>
                <source
                  media="(prefers-reduced-motion: reduce)"
                  srcSet="/gorro.webp"
                />
                <Image
                  src="/baile.webp"
                  width={40}
                  height={51}
                  alt=""
                  unoptimized
                />
              </picture>
              {all.length} recursos · {new Set(all.map((r) => r.author)).size}{" "}
              {new Set(all.map((r) => r.author)).size === 1
                ? "creador"
                : "creadores"}
            </div>
            <div className="orb-search">
              <UiIcon name="search" />
              <input
                ref={input}
                value={query}
                aria-label="Buscar recursos"
                placeholder="Buscar recursos"
                maxLength={100}
                onFocus={() => setPopup("search")}
                onClick={() => setPopup("search")}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOffset(0);
                  move(0);
                  setPopup("search");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && matches[cursor])
                    open(matches[cursor]);
                  if (
                    ["ArrowUp", "ArrowDown"].includes(e.key) &&
                    matches.length
                  ) {
                    e.preventDefault();
                    setPopup("search");
                    const i =
                      (cursor +
                        (e.key === "ArrowUp" ? -1 : 1) +
                        matches.length) %
                      matches.length;
                    move(i);
                    requestAnimationFrame(() =>
                      room.current
                        ?.querySelector(".orb-current")
                        ?.scrollIntoView({ block: "nearest" }),
                    );
                  }
                }}
              />
              {query ? (
                <button
                  aria-label="Borrar búsqueda"
                  onClick={() => {
                    setQuery("");
                    move(0);
                    setOffset(0);
                    setPopup("");
                  }}
                >
                  <UiIcon name="close" />
                </button>
              ) : (
                <kbd>/</kbd>
              )}
            </div>
          </>
        )}
        <button
          ref={shelf}
          className="orb-shelf"
          aria-expanded={popup === "shelf"}
          onClick={() => setPopup(popup === "shelf" ? "" : "shelf")}
        >
          <UiIcon name="layers" /> Mi estante <b>{collection.length}</b>
        </button>
        {popup && (
          <div className={"orb-list " + popup}>
            {!results.length &&
              (popup === "shelf"
                ? "Abre un recurso y guárdalo aquí."
                : "Sin resultados")}
            {results.map((r, i) => (
              <button
                key={r.id}
                className={
                  popup === "search" && i === cursor ? "orb-current" : ""
                }
                onClick={() => open(r)}
              >
                <ResourceThumb resource={r} sizes="50px" optimize />
                <span>
                  {highlight(title(r), popup === "search" ? q : "")}
                  <small>
                    {highlight(
                      r.author + " · " + group(r),
                      popup === "search" ? q : "",
                    )}
                  </small>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div
        ref={stage}
        className="orb-stage"
        data-mode={grid ? "grid" : "orbit"}
        data-focus={selected?.id || ""}
        data-closed={closed}
        onClick={(e) => {
          if (selected && e.target === stage.current) back();
        }}
      >
        {all.map((r, i) => {
          const active = visible.includes(r),
            chosen = selected === r,
            j = i % 12;
          if (!chosen && !active && i >= 12) return null;
          return (
            <button
              key={r.id}
              data-id={r.id}
              data-active={active}
              aria-pressed={chosen}
              aria-hidden={selected ? !chosen : !active}
              tabIndex={(selected ? !chosen : !active) ? -1 : 0}
              className="orb-book"
              style={
                {
                  "--cover": colors[j],
                  color: [1, 3, 7, 10].includes(j) ? "white" : "#161512",
                } as CSSProperties
              }
              aria-label={title(r) + " · " + r.author}
              onClick={() => (chosen ? setClosed(!closed) : open(r))}
            >
              <span className="orb-back" />
              <span className="orb-spine" />
              <span className="orb-edge" />
              <span className="orb-top" />
              <span className="orb-base" />
              <span className="orb-page">
                <small>{group(r)}</small>
                <strong>{title(r)}</strong>
                <span>{r.description}</span>
                <small>{r.author}</small>
              </span>
              <span className="orb-lid">
                <span className="orb-face">
                  <small>
                    VAMZ <span>№ {String(i + 1).padStart(2, "0")}</span>
                  </small>
                  <ResourceThumb resource={r} sizes="240px" optimize />
                  <strong>{title(r)}</strong>
                </span>
                <span className="orb-inner">V</span>
              </span>
            </button>
          );
        })}
      </div>
      {!selected ? (
        <>
          <div className="orb-copy">
            <h1>
              <span>Tu biblioteca</span>
              <span>
                de{" "}
                <button
                  className="orb-mini"
                  style={{ background: colors[mini % 12] }}
                  aria-label="Mezclar recursos"
                  onClick={() => {
                    room.current?.dispatchEvent(new Event("shuffle"));
                    notify("Biblioteca mezclada");
                    setMini((mini + 1) % all.length);
                  }}
                >
                  <ResourceThumb
                    key={mini}
                    resource={all[mini]}
                    optimize
                    sizes="80px"
                  />
                </button>{" "}
                Minecraft
              </span>
            </h1>
            <p>Explora y guarda recursos para tu mundo.</p>
            <button className="orb-dark" onClick={() => setGrid(!grid)}>
              {grid ? "Volver a la órbita" : "Ver colección"}{" "}
              <UiIcon name="arrow" />
            </button>
            <div className="orb-chips">
              {categories.map((c) => (
                <button
                  key={c}
                  aria-pressed={filter === c}
                  onClick={() => {
                    setFilter(filter === c ? "" : c);
                    move(0);
                    setOffset(0);
                  }}
                >
                  {c} <span>{all.filter((r) => group(r) === c).length}</span>
                </button>
              ))}
            </div>
          </div>
          {!matches.length && (
            <button
              className="orb-reset"
              onClick={() => {
                setFilter("");
                setQuery("");
                move(0);
              }}
            >
              Sin resultados · Limpiar filtros
            </button>
          )}
          <div className="orb-foot">
            <span>
              Arrastra para lanzar · Gira con la rueda · Pulsa para abrir
            </span>
            {matches.length > 12 && (
              <button
                onClick={() =>
                  setOffset(offset + 12 >= matches.length ? 0 : offset + 12)
                }
              >
                {offset + 12 >= matches.length
                  ? "Volver al inicio"
                  : "Más recursos"}{" "}
                <UiIcon name="arrow" />
              </button>
            )}
            <div>
              {["Órbita", "Cuadrícula"].map((s, i) => (
                <button
                  key={s}
                  aria-pressed={grid === !!i}
                  onClick={() => setGrid(!!i)}
                >
                  <UiIcon name={i ? "grid" : "globe"} />
                  {s}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          <article className="orb-detail" key={selected.id}>
            <small>
              {group(selected)} ·{" "}
              {new Date(
                selected.publishedAt || selected.createdAt,
              ).getFullYear()}
            </small>
            <h2>{title(selected)}</h2>Por {selected.author}
            <div>
              {formatBytes(selected.fileSize)} · {selected.downloads || 0}{" "}
              descargas ·{" "}
              {selected.rating
                ? "★ " + selected.rating.toFixed(1)
                : "Sin valorar"}
            </div>
            <p>{selected.description}</p>
            <nav>
              <Link className="orb-dark" href={"/recurso/" + selected.id}>
                Ver recurso <UiIcon name="arrow" />
              </Link>
              <button aria-pressed={!!stored} onClick={toggle}>
                {stored ? "Guardado ✓" : "Guardar en mi estante"}
              </button>
            </nav>
          </article>
          <div className="orb-controls">
            <button aria-label="Anterior" onClick={() => next(-1)}>
              <UiIcon name="arrow" />
            </button>
            <button onClick={() => setClosed(!closed)}>
              {closed ? "Abrir libro" : "Cerrar libro"}
            </button>
            <button aria-label="Siguiente" onClick={() => next(1)}>
              <UiIcon name="arrow" />
            </button>
          </div>
        </>
      )}
      <span hidden className="orb-tip" />
      <span role="status" className="orb-toast">
        {message}
      </span>
    </section>
  );
}
