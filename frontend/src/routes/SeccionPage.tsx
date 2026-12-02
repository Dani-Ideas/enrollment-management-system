import { DrillMenu2 } from "@/components/ui/DrillMenu2"
import { useSecciones } from "@/components/navegacion/useSecciones"
import { etiquetaNivelSolicitudes, useMenuSolicitudes } from "@/components/navegacion/menuSolicitudes"
import { DrillMenu } from "@/components/ui/DrillMenu"

// 🧭 NAVEGACION -- ARCHIVO COMPLETO: el submenu de una seccion, dibujado en el contenido principal.

export function SeccionPage({ seccionId }: { seccionId: string }) {
  const secciones = useSecciones()
  const seccion = secciones.find((s) => s.id === seccionId)
  const menuSolicitudes = useMenuSolicitudes()

  if (seccion === undefined || seccion.submenu === undefined) return null

  return (
    <section className="w-full space-y-4">
      <header>
        <h2 className="text-seccion font-semibold tracking-titulo">{seccion.label}</h2>
        {seccion.descripcion !== undefined && (
          <p className="text-sm text-muted-foreground">{seccion.descripcion}</p>
        )}
      </header>

      {/* Solicitudes usa DrillMenu2: los bullets quedan arriba, ocupando un par de renglones,
          y todo el alto restante es para el formulario o el tablero que se inyecta abajo.
          Las demas secciones siguen con el DrillMenu de siempre. */}
      {seccionId === "solicitudes" ? (
        <DrillMenu2 items={menuSolicitudes} etiquetaNivel={etiquetaNivelSolicitudes} />
      ) : (
        <DrillMenu items={seccion.submenu} />
      )}
    </section>
  )
}
