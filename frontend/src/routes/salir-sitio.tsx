import { createFileRoute } from "@tanstack/react-router"
import { SalirSitioPage } from "@/pages/SalirSitioPage"

export const Route = createFileRoute("/salir-sitio")({
  component: SalirSitioPage,
})
