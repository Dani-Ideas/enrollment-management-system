import { useEffect, useRef } from "react"
import { Link, useSearch } from "@tanstack/react-router"
import { XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TableroImplantaciones } from "@/components/Sol-Implantacion-Panel/TableroImplantaciones"
import { PanelImplantacionPage } from "@/pages/PanelImplantacionPage"

// 🧭 NAVEGACION -- ARCHIVO COMPLETO: lo que inyecta la hoja "Ver implantaciones".
//
// Inyecta el tablero y, cuando hay una solicitud elegida
// (?sel= en la URL), su panel DEBAJO. Misma regla que el resto del menu: nada reemplaza la
// pantalla, todo se apila hacia abajo, y el tablero de arriba queda vivo con sus filtros
// intactos para elegir otra.
//
// Vive ACA y no dentro del tablero para no armar un ciclo de imports: el barril de
// Sol-Implantacion-Panel exporta TableroImplantaciones, y PanelImplantacionPage importa de
// ese barril -- el tablero importando la pagina cerraria el circulo.
export function TableroConPanel() {
  const { sel } = useSearch({ strict: false }) as { sel?: number }
  const refPanel = useRef<HTMLDivElement>(null)

  // Bajar hasta el panel recien abierto. Aca scrollIntoView es seguro: no hay carousel de
  // por medio (dentro de un paso del wizard rompe el viewport de Embla).
  useEffect(() => {
    if (sel === undefined) return
    refPanel.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [sel])

  return (
    <div className="space-y-4">
      <TableroImplantaciones />

      {sel !== undefined && (
        // key: pasar de una solicitud a otra REMONTA el panel, en vez de arrastrar el
        // estado de la anterior mientras carga la nueva.
        <div key={sel} ref={refPanel} className="scroll-mt-16 space-y-3 border-t pt-4">
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link to="/solicitudes" search={(anterior) => ({ ...anterior, sel: undefined })} />}
          >
            <XIcon />
            Cerrar el panel
          </Button>
          <PanelImplantacionPage id={sel} />
        </div>
      )}
    </div>
  )
}
