import { ArrowRightIcon, GitCompareIcon } from "lucide-react"
import type { SolNImplantacionDto } from "@/api/types"
import { Card } from "@/components/ui/card"
import { cn } from "cn"
import type { PanelImplantacionApi } from "./usePanelImplantacion"

// 📊 PANEL/TABLERO -- ARCHIVO COMPLETO: que cambió respecto de la solicitud anterior.
//
// No hay NADA inventado aca: las dos solicitudes salen de la lista que el panel ya tiene
// (misma queryKey ["solicitudes"]), y cada renglon se calcula comparando los dos DTO. Si
// el backend no manda solicitudAnteriorId, este bloque no se muestra -- lo decide la
// pagina.
//
// Lo UNICO declarado a mano es que campos se comparan y como se leen: esa lista de abajo.
// Agregar un campo al DTO y quererlo en el diff es agregar UN renglon aca, no tocar el
// render.

const CAMPOS: { etiqueta: string; leer: (s: SolNImplantacionDto) => string }[] = [
  { etiqueta: "Proyecto", leer: (s) => s.proyecto },
  { etiqueta: "Versión", leer: (s) => s.version },
  // Los catalogos llegan ANIDADOS, no aplanados a texto: cada `leer` baja al campo que se
  // muestra. Eso es justamente lo que esta lista existe para absorber.
  { etiqueta: "Sistema", leer: (s) => s.sistema.nombre },
  { etiqueta: "Ambiente", leer: (s) => s.ambiente.nombre },
  { etiqueta: "Estado", leer: (s) => s.estado.estado },
  { etiqueta: "Resp. de proyecto", leer: (s) => s.responsableProyecto.nombreLargo },
  { etiqueta: "Resp. de desarrollo", leer: (s) => s.responsableDesarrollo.nombreLargo },
  {
    etiqueta: "Resp. de implantación",
    leer: (s) => s.responsableImplantacion.nombreLargo,
  },
  { etiqueta: "Fecha planteada", leer: (s) => s.fechaImplantacionPlaneada ?? "" },
  { etiqueta: "Fecha real", leer: (s) => s.fechaImplantacionReal ?? "" },
  { etiqueta: "Descripción", leer: (s) => s.descripcion ?? "" },
]

function Valor({ texto, cambio }: { texto: string; cambio: boolean }) {
  if (texto === "") {
    return <span className="text-xs text-muted-foreground italic">vacío</span>
  }
  return <span className={cn("text-xs", cambio && "font-medium")}>{texto}</span>
}

export function DiffVersiones({
  panel,
  anterior,
  demo = false,
}: {
  panel: PanelImplantacionApi
  anterior: SolNImplantacionDto
  // true cuando "anterior" es la version HARDCODEADA de datosFicticios.ts, no una
  // solicitud real. Se avisa en pantalla para no hacer pasar datos inventados por buenos.
  demo?: boolean
}) {
  const actual = panel.actual
  if (actual === null) return null

  const filas = CAMPOS.map((campo) => {
    const antes = campo.leer(anterior)
    const ahora = campo.leer(actual)
    return { etiqueta: campo.etiqueta, antes, ahora, cambio: antes !== ahora }
  })
  const cambiados = filas.filter((f) => f.cambio)

  return (
    <Card className="gap-3 px-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold">
          <GitCompareIcon className="size-4" />
          Cambios respecto de la #{anterior.idImplantacion}
        </h3>
        <span className="text-xs text-muted-foreground">
          {cambiados.length} de {filas.length} campos
        </span>
      </div>

      {demo && (
        <p className="rounded-lg border border-dashed p-2 text-xs text-muted-foreground">
          Esta solicitud no tiene una anterior de verdad: se compara contra una versión de
          ejemplo para mostrar cómo se vería.
        </p>
      )}

      {cambiados.length === 0 ? (
        <p className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">
          Las dos solicitudes tienen los mismos datos de cabecera.
        </p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {cambiados.map((f) => (
            <li key={f.etiqueta} className="grid grid-cols-1 gap-1 p-2.5 sm:grid-cols-[10rem_1fr]">
              <span className="text-xs text-muted-foreground">{f.etiqueta}</span>
              <span className="flex min-w-0 flex-wrap items-center gap-2">
                <span className="min-w-0 line-through opacity-60">
                  <Valor texto={f.antes} cambio={false} />
                </span>
                <ArrowRightIcon className="size-3 shrink-0 text-muted-foreground" />
                <span className="min-w-0">
                  <Valor texto={f.ahora} cambio />
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
