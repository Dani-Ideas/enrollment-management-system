import { DrillMenu2, type DrillMenu2Item } from "@/components/ui/DrillMenu2"
import { useSecciones } from "@/components/navegacion/useSecciones"

export function HomePage() {
  const secciones = useSecciones()

  const items: DrillMenu2Item[] = secciones.map((seccion) => ({
    id: seccion.id,
    to: seccion.to,
    label: seccion.label,
    descripcion: seccion.descripcion,
    icon: seccion.icon,
    // Solicitudes tiene pantalla propia: que el clic lleve ahi en vez de desplegar el
    // menu (sus hojas inyectan el formulario, y la portada no es el lugar).
    submenu: seccion.id === "solicitudes" ? undefined : seccion.submenu,
  }))

  return (
    <section className="mb-12">
      <DrillMenu2 items={items} />
    </section>
  )
}
