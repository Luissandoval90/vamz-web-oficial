"use client";

import { useRef, useState, useId } from "react";
import { ResourceThumb } from "./resource-thumb";
import { ResourceMetrics } from "./resource-metrics";
import { UiIcon } from "./ui-icon";
import { formatBytes, getFileExtension } from "@/lib/resource-utils";
import { cardKind } from "@/lib/catalog-groups";
import type { CatalogResource } from "./resource-catalog";

const date = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
export function ResourceCard({
  resource,
  kind,
  priority = false,
}: {
  resource: CatalogResource;
  kind?: string;
  priority?: boolean;
}) {
  const title = resource.title?.trim() || resource.filename;

  const label = kind || cardKind(resource);
  const size = formatBytes(resource.fileSize);
  return (
    <article className="product" data-reveal="card">
      <div className="product-link">
        <div className="product-art">
          <ResourceThumb
            resource={resource}
            optimize
            priority={priority}
            sizes="(max-width:620px) 100vw, (max-width:1050px) 50vw, 400px"
          />
          <span>{label}</span>
        </div>
        <div className="product-text">
          <h3>{title}</h3>
          <p>
            <span>{resource.author}</span>
            <span>{size}</span>
          </p>
        </div>
      </div>
      <div className="product-bottom">
        <ResourceMetrics {...resource} />
      </div>
      <ResourcePreview resource={resource} kind={label} />
    </article>
  );
}

export function ResourcePreview({
  resource,
  kind,
  onOpen,
}: {
  resource: CatalogResource;
  kind?: string;
  onOpen?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(false);
  const titleId = useId();
  const title = resource.title?.trim() || resource.filename;
  const label = kind || cardKind(resource);
  const extension = getFileExtension(resource.filename).toUpperCase();
  const size = formatBytes(resource.fileSize);
  return (
    <>
      <button
        type="button"
        aria-label={"Vista previa de " + title}
        aria-haspopup="dialog"
        className="preview-hit"
        onClick={() => {
          onOpen?.();
          setShown(true);
          dialog.current?.showModal();
          void fetch("/api/resources/" + resource.id + "/stats", {
            method: "POST",
          }).catch(() => {});
        }}
      />
      <dialog
        className="peek"
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => setShown(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="peek-inner">
          <button
            type="button"
            className="peek-close"
            aria-label="Cerrar vista rápida"
            onClick={() => dialog.current?.close()}
          >
            <UiIcon name="close" />
          </button>
          {shown && (
            <ResourceThumb
              resource={resource}
              optimize
              sizes="(max-width:700px) 95vw, 620px"
            />
          )}
          <div className="peek-text">
            <small>
              {label}{extension && extension !== label.toUpperCase() ? " · " + extension : ""} · {size}
            </small>
            <h2 id={titleId}>{title}</h2>
            <p>
              {resource.author} ·{" "}
              {date.format(
                new Date(resource.publishedAt ?? resource.createdAt),
              )}
            </p>
            {resource.description?.trim() && (
              <p className="peek-description">{resource.description}</p>
            )}
            <ResourceMetrics {...resource} />
            <a
              className="action-button is-accent"
              download={resource.filename}
              href={"/api/resources/" + resource.id + "?download=1"}
            >
              <UiIcon name="download" /> Descargar
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
