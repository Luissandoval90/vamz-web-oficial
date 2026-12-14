import { WinterHero } from "@/components/winter-hero";
import Image from "next/image";
import Link from "next/link";
import { PublicFrame } from "@/components/public-frame";
import { FeaturedCarousel } from "@/components/featured-carousel";
import { ResourceCard } from "@/components/resource-card";
import { SocialLinkIcon } from "@/components/social-link-icon";
import { UiIcon } from "@/components/ui-icon";
import {
  getPublicResources,
  getPublicSocialLinks,
  getPublicMinecraftVersions,
} from "@/lib/public-content";
import {
  getSocialLinkDisplayName,
  getSocialLinkDescription,
  getSocialLinkHandle,
} from "@/lib/social-links";
import { formatBytes } from "@/lib/resource-utils";
import { ResourceThumb } from "@/components/resource-thumb";
export const dynamic = "force-dynamic";
const questions = [
  [
    "¿Necesito una cuenta para descargar?",
    "Puedes explorar y descargar los recursos publicados sin registrarte. Crea una cuenta para comentar o compartir una reseña.",
  ],
  [
    "¿Cómo instalo un pack o addon?",
    "Abre la ficha y revisa el formato y la descripción del autor. En Bedrock, los archivos .mcpack y .mcaddon suelen importarse al abrirlos con Minecraft. Los archivos comprimidos pueden necesitar pasos adicionales según el recurso.",
  ],
  [
    "¿Cómo encuentro una versión para mi dispositivo?",
    "Entra en Minecraft y filtra por edición y plataforma. Antes de descargar, comprueba esos datos y el tamaño del archivo en su ficha.",
  ],
  [
    "¿Por qué mi reseña todavía no aparece?",
    "Las reseñas se revisan antes de publicarse. Si editas una reseña, vuelve a revisión. Puedes consultar su estado y retirarla desde la misma ficha al iniciar sesión.",
  ],
];
export default async function Home() {
  const [resources, links, versions] = await Promise.all([
    getPublicResources(),
    getPublicSocialLinks(),
    getPublicMinecraftVersions(),
  ]);
  const featured = resources.slice(0, 4);
  const featuredIds = new Set(featured.map((resource) => resource.id));
  const latest = resources
    .filter((resource) => !featuredIds.has(resource.id))
    .slice(0, 3);
  const discord = links.find(
    (link) => link.platform.toLowerCase() === "discord",
  );
  return (
    <PublicFrame>
      <main id="contenido" className="studio-home">
        <div className="page-shell">
          <WinterHero />
          {featured.length > 0 && (
            <div className="studio-showcase" data-reveal="section">
              <FeaturedCarousel resources={featured} />
            </div>
          )}
        </div>
        {latest.length > 0 && (
          <section
            className="page-shell studio-section studio-new"
            id="novedades"
            aria-labelledby="latest-title"
          >
            <div className="studio-section-heading" data-reveal="heading">
              <div>
                <h2 id="latest-title">Más recursos</h2>
              </div>
              <Link href="/recursos" className="text-link">
                Ver los {resources.length} recursos <UiIcon name="arrow" />
              </Link>
            </div>

            <div className="public-resource-grid">
              {latest.map((resource) => (
                <ResourceCard key={resource.id} resource={resource} />
              ))}
            </div>
          </section>
        )}
        <section
          data-reveal="section"
          className="studio-minecraft"
          aria-labelledby="minecraft-title"
        >
          <div className="studio-minecraft-landscape" data-parallax>
            <Image src="/minecraft-landscape.webp" alt="" fill sizes="100vw" />
          </div>
          <div className="page-shell studio-minecraft-inner">
            <div>
              <span className="minecraft-edition-tag">
                <UiIcon name="layers" /> Versiones de Minecraft
              </span>
              <h2 id="minecraft-title">Minecraft para tu dispositivo</h2>
              <p>
                Consulta las ediciones disponibles y el tamaño de cada descarga.
              </p>
              <Link href="/minecraft" className="action-button is-accent">
                Encuentra tu versión <UiIcon name="arrow" />
              </Link>
            </div>
            {versions[0] ? (
              <div className="edition-card version-preview">
                <ResourceThumb resource={versions[0]} optimize />
                <div>
                  <span>
                    {versions[0].edition} · {versions[0].platform}
                  </span>
                  <h3>Minecraft {versions[0].version}</h3>
                  <p>
                    {formatBytes(versions[0].fileSize)} · {versions.length}{" "}
                    {versions.length === 1
                      ? "versión disponible"
                      : "versiones disponibles"}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </section>
        <section
          className="page-shell studio-section studio-community"
          data-reveal="section"
          id="comunidad"
          aria-labelledby="community-title"
        >
          <div className="studio-section-heading" data-reveal="heading">
            <div>
              <h2 id="community-title">Comunidad VAMZ</h2>
            </div>
          </div>
          <div className="social-hub">
            {discord ? (
              <a
                href={discord.url}
                className="discord-hub"
                target="_blank"
                rel="noopener noreferrer"
              >
                <SocialLinkIcon
                  platform="discord"
                  className="discord-hub-icon"
                />
                <div>
                  <span>Nos vemos en Discord</span>
                  <h3>
                    Una buena partida
                    <br />
                    empieza con buena compañía.
                  </h3>
                  <p>
                    Comparte tus mundos, descubre ideas y charla con la
                    comunidad de VAMZ.
                  </p>
                </div>
                <span className="discord-hub-button">
                  Entrar a la comunidad <UiIcon name="external" />
                </span>
                <span className="discord-hub-decoration" aria-hidden="true">
                  <SocialLinkIcon platform="discord" />
                </span>
              </a>
            ) : null}
            <div className="social-hub-grid">
              {links
                .filter((link) => link.id !== discord?.id)
                .map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    className="social-hub-card"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="social-hub-card-top">
                      <SocialLinkIcon platform={link.platform} />
                      <UiIcon name="external" />
                    </span>
                    <strong>{getSocialLinkDisplayName(link.platform)}</strong>
                    <p>{getSocialLinkDescription(link.platform)}</p>
                    <span className="social-handle">
                      {getSocialLinkHandle(link.url)}
                    </span>
                  </a>
                ))}
            </div>
          </div>
        </section>
        <section
          className="page-shell studio-section studio-help"
          id="ayuda"
          data-reveal="section"
          aria-labelledby="help-title"
        >
          <div>
            <h2 id="help-title">Preguntas frecuentes</h2>
          </div>
          <div className="help-questions">
            {questions.map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <UiIcon name="chevron" />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </PublicFrame>
  );
}
