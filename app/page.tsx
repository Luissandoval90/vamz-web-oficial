import Link from "next/link";
import { WinterHero } from "@/components/winter-hero";
import { OrbitRoom } from "@/components/orbit";
import { Inter, Inter_Tight } from "next/font/google";
import "./orbit.css";

import { PublicFrame } from "@/components/public-frame";
import { FeaturedCarousel } from "@/components/featured-carousel";
import { NetworkLink } from "@/components/network-link";
import { UiIcon } from "@/components/ui-icon";
import { getPublicResources, getPublicSocialLinks } from "@/lib/public-content";
export const dynamic = "force-dynamic";
const display = Inter_Tight({ subsets: ["latin"], variable: "--orb-title" });
const ui = Inter({ subsets: ["latin"], variable: "--orb-ui" });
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
  const [resources, links] = await Promise.all([
    getPublicResources(),
    getPublicSocialLinks(),
  ]);
  const featured = resources.slice(12, 16);
  return (
    <PublicFrame>
      <main id="contenido" className="studio-home">
        {resources.length ? (
          <div className={display.variable + " " + ui.variable}>
            <OrbitRoom resources={resources} />
          </div>
        ) : (
          <WinterHero />
        )}
        <div className="page-shell">
          {featured.length > 0 && (
            <div className="studio-showcase" data-reveal="section">
              <div className="summit-heading">
                <h2>Más para explorar</h2>
                <Link href="/recursos">
                  Ver todos <UiIcon name="arrow" />
                </Link>
              </div>
              <FeaturedCarousel resources={featured} />
            </div>
          )}
        </div>
        {links.length > 0 && (
          <section id="comunidad" className="summit-community page-shell">
            <h2>Comunidad</h2>
            <nav
              className="networks"
              data-reveal="section"
              aria-label="Comunidad"
            >
              {links.map((link) => (
                <NetworkLink
                  key={link.id}
                  platform={link.platform}
                  url={link.url}
                />
              ))}
            </nav>
          </section>
        )}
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
      <div className="snowfall" aria-hidden="true">
        {Array.from({ length: 43 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 101) + "%",
              animationDelay: -((i * 3.73) % 13) + "s",
              animationDuration: 7 + (i % 8) + "s",
              fontSize: 9 + ((i * 5) % 14) + "px",
            }}
          >
            {i % 2 === 0 ? <UiIcon name="snowflake" /> : null}
          </i>
        ))}
      </div>
    </PublicFrame>
  );
}
