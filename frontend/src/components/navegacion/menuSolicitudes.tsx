import { useQuery } from "@tanstack/react-query"
import { Building2Icon, ListIcon, PencilIcon, PlusIcon } from "lucide-react"
import { CATALOGOS_GENERALES_QUERY } from "@/api/client"
import type { DrillMenu2Item } from "@/components/ui/DrillMenu2"
import { TableroImplantaciones } from "@/components/Sol-Implantacion-Panel/TableroImplantaciones"
import { FormularioImplantaciones } from "@/components/Sol-Implantacion-Form/FormularioImplantaciones"

// 🧭 NAVEGACION -- ARCHIVO COMPLETO: los bullets de Solicitudes y QUE inyecta cada hoja.
//
// Acá se ve para qué sirve DrillMenu2: cada hoja trae su propio bloque ya armado. El
// formulario entra con la accion y el ambiente por props (no por la URL), así que elegir
// otra opción arriba lo reemplaza sin navegar a ningún lado.
export function useMenuSolicitudes(): DrillMenu2Item[] {
  const catalogosQuery = useQuery(CATALOGOS_GENERALES_QUERY)
  const ambientes = catalogosQuery.data?.ambientes ?? []

  // Cada ambiente es una hoja que inyecta el formulario ya configurado. Si los catálogos
  // todavía no llegaron, la opción queda sin submenu y entra con el ambiente por defecto
  // (el que resuelve el propio hook del formulario), en vez de mostrar una lista vacía.
  function porAmbiente(accion: "crear" | "actualizar"): DrillMenu2Item["submenu"] {
    if (ambientes.length === 0) return undefined
    return ambientes.map((a) => ({
      id: `${accion}-${a.id}`,
      label: a.nombre,
      icon: Building2Icon,
      contenido: <FormularioImplantaciones accion={accion} ambiente={String(a.id)} />,
    }))
  }

  return [
    {
      id: "lista",
      label: "Ver implantaciones",
      descripcion: "tablero con filtros",
      icon: ListIcon,
      contenido: <TableroImplantaciones />,
    },
    {
      id: "crear",
      label: "Crear una solicitud",
      descripcion: "elegí el ambiente",
      icon: PlusIcon,
      submenu: porAmbiente("crear"),
      contenido: ambientes.length === 0 ? <FormularioImplantaciones accion="crear" /> : undefined,
    },
    {
      id: "actualizar",
      label: "Actualizar una existente",
      descripcion: "elegí el ambiente",
      icon: PencilIcon,
      submenu: porAmbiente("actualizar"),
      contenido: ambientes.length === 0 ? <FormularioImplantaciones accion="actualizar" /> : undefined,
    },
  ]
}

export function etiquetaNivelSolicitudes(profundidad: number): string {
  return profundidad === 0 ? "Qué querés hacer" : "En qué ambiente"
}
