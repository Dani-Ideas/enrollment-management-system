import { createFileRoute } from "@tanstack/react-router"
import { SeccionPage } from "@/pages/SeccionPage"

export const Route = createFileRoute("/solicitudes")({
  // "q" es el texto del buscador de la barra superior y "sel" la solicitud abierta en el
  // tablero. Las dos viajan por la URL para que la pantalla se pueda compartir y sobreviva
  // al refresh. "sel" ademas hace que el boton atras cierre el panel en vez de sacarte de
  // la seccion.
  validateSearch: (search: Record<string, unknown>): { q?: string; sel?: number } => {
    const q = typeof search.q === "string" && search.q !== "" ? search.q : undefined
    const sel = Number(search.sel)
    return {
      ...(q !== undefined && { q }),
      ...(Number.isInteger(sel) && sel > 0 && { sel }),
    }
  },
  component: () => <SeccionPage seccionId="solicitudes" />,
})
