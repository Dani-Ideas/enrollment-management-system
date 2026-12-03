import { createFileRoute } from "@tanstack/react-router"
import { SeccionPage } from "@/pages/SeccionPage"

export const Route = createFileRoute("/solicitudes")({
  // "q" es el texto del buscador de la barra superior: viaja por la URL para que la
  // busqueda se pueda compartir y sobreviva al refresh.
  validateSearch: (search: Record<string, unknown>): { q?: string } =>
    typeof search.q === "string" && search.q !== "" ? { q: search.q } : {},
  component: () => <SeccionPage seccionId="solicitudes" />,
})
