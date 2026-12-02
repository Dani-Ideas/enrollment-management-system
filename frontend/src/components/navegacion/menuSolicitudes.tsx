import { useQuery } from "@tanstack/react-query"
import { Building2Icon, EyeIcon, ListIcon, PencilIcon, PlusIcon } from "lucide-react"
import { CATALOGOS_INSCRIPCION_QUERY } from "@/api/client"
import type { DrillMenu2Item } from "@/components/ui/DrillMenu2"
import { TableroSolicitudes } from "@/components/panel-solicitud/TableroSolicitudes"
import { FormularioInscripciones } from "@/routes/inscripciones/FormularioInscripciones"

// 🧭 NAVEGACION -- ARCHIVO COMPLETO: los bullets de Solicitudes y QUE inyecta cada hoja.
//
// Acá se ve para qué sirve DrillMenu2: cada hoja trae su propio bloque ya armado. El
// formulario entra con la accion y el ambiente por props (no por la URL), así que elegir
// otra opción arriba lo reemplaza sin navegar a ningún lado.
export function useMenuSolicitudes(): DrillMenu2Item[] {
  const catalogosQuery = useQuery(CATALOGOS_INSCRIPCION_QUERY)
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
      contenido: <FormularioInscripciones accion={accion} ambiente={String(a.id)} />,
    }))
  }

  return [
    {
      id: "lista",
      label: "Ver inscripciones",
      descripcion: "tablero con filtros",
      icon: ListIcon,
      contenido: <TableroSolicitudes />,
    },
    {
      id: "crear",
      label: "Crear una solicitud",
      descripcion: "elegí el ambiente",
      icon: PlusIcon,
      submenu: porAmbiente("crear"),
      contenido: ambientes.length === 0 ? <FormularioInscripciones accion="crear" /> : undefined,
    },
    {
      id: "actualizar",
      label: "Actualizar una existente",
      descripcion: "elegí el ambiente",
      icon: PencilIcon,
      submenu: porAmbiente("actualizar"),
      contenido: ambientes.length === 0 ? <FormularioInscripciones accion="actualizar" /> : undefined,
    },
    {
      id: "consultar",
      label: "Consultar una cadena",
      descripcion: "solo lectura",
      icon: EyeIcon,
      contenido: <FormularioInscripciones accion="consultar" />,
    },
  ]
}

export function etiquetaNivelSolicitudes(profundidad: number): string {
  return profundidad === 0 ? "Qué querés hacer" : "En qué ambiente"
}
