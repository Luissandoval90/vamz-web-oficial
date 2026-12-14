import type { Metadata } from "next";

import { PublicFrame } from "@/components/public-frame";
import { MinecraftCatalog } from "@/components/minecraft-catalog";
import { getPublicMinecraftVersions } from "@/lib/public-content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Versiones de Minecraft",
  description:
    "Encuentra las versiones de Minecraft publicadas por VAMZ, organizadas por edición y plataforma.",
};

export default async function MinecraftPage() {
  const versions = await getPublicMinecraftVersions();
  return (
    <PublicFrame>
      <main className="page-shell catalog-page" id="contenido">
        <div className="catalog-page-heading">
          <div>
            <h1 className="page-title">Versiones de Minecraft</h1>
          </div>
        </div>
        <MinecraftCatalog versions={versions} />
      </main>
    </PublicFrame>
  );
}
