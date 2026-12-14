import {
  getFileExtension,
  imageExtensions,
  archiveExtensions,
  getResourceKind,
} from "./resource-utils";
export const groups = [
  ["all", "Todos", "grid"],
  ["addons", "Addons", "cube"],
  ["textures", "Texturas", "layers"],
  ["packs", "Packs y archivos", "folder"],
  ["images", "Imágenes", "eye"],
  ["documents", "Documentos", "message"],
  ["other", "Otros", "spark"],
] as const;
export function resourceGroup(item: {
  filename: string;
  title: string | null;
}) {
  const ext = getFileExtension(item.filename);
  const text = (item.filename + " " + (item.title || "")).toLowerCase();
  if (imageExtensions.has(ext)) return "Imágenes";
  if (ext === "pdf") return "Documentos";
  if (/mcaddon|add[ -]?on\b|add[ -]?ons\b|behavior[ _-]?pack/.test(text))
    return "Addons";
  if (
    /textur|visuals?|shader|resource[ _-]?pack|invisible armor|totem|prizma|lumina/.test(
      text,
    )
  )
    return "Texturas";
  return archiveExtensions.has(ext) ? "Packs y archivos" : "Otros";
}
export function cardKind(item: { filename: string; title: string | null }) {
  const group = resourceGroup(item);
  if (group === "Addons") return "Addon";
  if (group === "Texturas") return "Texturas";
  return getResourceKind(item.filename);
}
