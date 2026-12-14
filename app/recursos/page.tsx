import type { Metadata } from "next";

import { PublicFrame } from "@/components/public-frame";
import { ResourceCatalog } from "@/components/resource-catalog";
import { getPublicResources } from "@/lib/public-content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  alternates: { canonical: "/recursos" },
  title: "Recursos",
  description:
    "Explora y descarga los recursos y portadas publicados por VAMZ.",
};

export default async function RecursosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const resources = await getPublicResources();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.slice(0, 120) : "";
  const category =
    typeof params.type === "string" ? params.type.slice(0, 20) : "all";
  return (
    <PublicFrame>
      <main className="page-shell catalog-page" id="contenido">
        <div className="catalog-page-heading">
          <div>
            <h1 className="page-title">Recursos</h1>
          </div>
        </div>
        <ResourceCatalog
          key={query + ":" + category}
          resources={resources}
          initialSearch={query}
          initialCategory={category}
        />
      </main>
    </PublicFrame>
  );
}
