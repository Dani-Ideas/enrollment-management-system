import { createFileRoute } from "@tanstack/react-router"
import { PanelImplantacionPage } from "@/pages/PanelImplantacionPage"

// 📊 PANEL/TABLERO -- el id va en la ruta (no en search) porque es la identidad del
// recurso: /solicitud/41 se comparte, se marca y el boton atras funciona.
export const Route = createFileRoute("/solicitud/$id")({
  component: PanelImplantacionPage,
})
