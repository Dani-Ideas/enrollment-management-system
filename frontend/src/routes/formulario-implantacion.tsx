import { createFileRoute } from "@tanstack/react-router"
import { FormularioImplantaciones } from "@/components/Sol-Implantacion-Form/FormularioImplantaciones"
import { ACCIONES, type Accion } from "@/components/Sol-Implantacion-Form/types"

export const Route = createFileRoute("/formulario-implantacion")({
  validateSearch: (search: Record<string, unknown>): { accion?: Accion; ambiente?: string } => ({
    accion: ACCIONES.includes(search.accion as Accion) ? (search.accion as Accion) : undefined,
    ambiente: typeof search.ambiente === "string" && search.ambiente !== "" ? search.ambiente : undefined,
  }),
  remountDeps: ({ search }) => search,
  component: FormularioImplantaciones,
})
