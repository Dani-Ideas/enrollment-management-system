import { useMatchRoute, type LinkProps } from "@tanstack/react-router"
import { FileTextIcon, FlaskConicalIcon, LogOutIcon, type LucideIcon } from "lucide-react"
import type { DrillMenu2Item } from "@/components/ui/DrillMenu2"
import { useMenuSolicitudes } from "./menuSolicitudes"

// 🧭 NAVEGACION -- ARCHIVO COMPLETO: unica fuente de verdad del menu (sidebar + submenu + home).

// 🧭 NAVEGACION -- ARCHIVO COMPLETO: unica fuente de verdad del menu (sidebar + submenu + home).

export type SeccionNav = {
  id: string
  label: string
  descripcion?: string
  icon: LucideIcon
  to: LinkProps["to"]
  submenu?: DrillMenu2Item[]
  // Rutas que PERTENECEN a la seccion aunque el menu ya no navegue a ellas: sus hojas
  // inyectan contenido y por eso no tienen "to". Sin esto la barra de arriba no sabria
  // que /solicitud/$id es "Solicitudes".
  rutas?: LinkProps["to"][]
}

export function useSecciones(): SeccionNav[] {
  // El menu de Solicitudes se define en UN solo lugar (menuSolicitudes.tsx) y se usa en
  // los tres: el sidebar, el home y la pantalla de la seccion. Antes habia dos listas
  // distintas para el mismo menu -- una que navegaba y otra que inyectaba -- asi que
  // segun por donde entraras hacia una cosa u otra.
  const menuSolicitudes = useMenuSolicitudes()

  return [
    {
      id: "docente",
      label: "Para Docente",
      descripcion: "Sitio para los maestros.",
      icon: LogOutIcon,
      to: "/salir-sitio",
    },
    {
      id: "solicitudes",
      label: "Solicitudes",
      descripcion: "Registro, edicion, conulta de solicitudes.",
      icon: FileTextIcon,
      to: "/solicitudes",
      // /formulario-implantacion ya no se lista: redirige a /solicitudes, asi que nunca
      // llega a ser la ruta activa.
      rutas: ["/solicitud/$id"],
      submenu: menuSolicitudes,
    },
    {
      // 🧪 EJEMPLO: no es parte del flujo de produccion. Es la unica pantalla que consume
      // ⏰ recordatorios y 📧 correos, que llegaron en el merge con UiV2Fiction sin
      // consumidor. Se lista en el menu para que se pueda abrir y ver; cuando el correo se
      // cablee de verdad en el wizard, esta entrada y su pagina se borran juntas.
      id: "ejemplo-correos",
      label: "Ejemplo correos",
      descripcion: "Recordatorios por plazo y correos simulados.",
      icon: FlaskConicalIcon,
      to: "/ejemplo-correos",
    },
  ]
}

// Recorre el arbol entero, no solo el primer nivel: con los ambientes el menu tiene dos
// niveles, y "to" es opcional (una hoja que inyecta contenido no navega a ningun lado).
function contieneRuta(items: DrillMenu2Item[], coincide: (to: LinkProps["to"]) => boolean): boolean {
  return items.some(
    (item) =>
      (item.to !== undefined && coincide(item.to)) ||
      (item.submenu !== undefined && contieneRuta(item.submenu, coincide)),
  )
}

export function useSeccionActiva(): SeccionNav | undefined {
  const secciones = useSecciones()
  const matchRoute = useMatchRoute()

  function coincide(to: LinkProps["to"]): boolean {
    return matchRoute({ to } as Parameters<typeof matchRoute>[0]) !== false
  }

  return secciones.find((seccion) => {
    if (coincide(seccion.to)) return true
    if (seccion.rutas?.some(coincide) === true) return true
    return seccion.submenu !== undefined && contieneRuta(seccion.submenu, coincide)
  })
}
