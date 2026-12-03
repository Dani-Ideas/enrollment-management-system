import { DrillMenu2 } from "@/components/ui/DrillMenu2"
import { useSecciones } from "@/components/navegacion/useSecciones"
import { etiquetaNivelSolicitudes } from "@/components/navegacion/menuSolicitudes"

// 🧭 NAVEGACION -- ARCHIVO COMPLETO: el submenu de una seccion, dibujado en el contenido principal.

export function SeccionPage({ seccionId }: { seccionId: string }) {
  const secciones = useSecciones()
  const seccion = secciones.find((s) => s.id === seccionId)

  if (seccion === undefined || seccion.submenu === undefined) return null

  return (
    <section className="w-full space-y-4">
      <header>
        <h2 className="text-seccion font-semibold tracking-titulo">{seccion.label}</h2>
        {seccion.descripcion !== undefined && (
          <p className="text-sm text-muted-foreground">{seccion.descripcion}</p>
        )}
      </header>

      {/* Los bullets quedan arriba, ocupando un par de renglones, y todo el alto restante
          es para el formulario o el tablero que se inyecta abajo. Solicitudes usa el menu
          que INYECTA contenido; las demas secciones, el suyo, que navega. */}
      <DrillMenu2
        items={seccion.submenu}
        etiquetaNivel={seccionId === "solicitudes" ? etiquetaNivelSolicitudes : undefined}
      />
    </section>
  )
}
