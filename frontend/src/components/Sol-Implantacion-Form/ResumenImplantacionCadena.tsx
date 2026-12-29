import type { Ref } from "react"
import { CheckCircle2Icon, XCircleIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// Los tipos del resumen viven en types.ts, con el resto de los tipos del wizard.
import type { SeccionResumen } from "./types"

// ◽ RESUMEN -- ARCHIVO COMPLETO: este componente ES el panel de resumen.
export function ResumenImplantacionCadena({
  secciones,
  ref,
}: {
  secciones: SeccionResumen[]
  ref?: Ref<HTMLDivElement>
}) {
  if (secciones.length === 0) {
    return null
  }

  return (
    <Card ref={ref} className="flex h-full flex-col overflow-hidden shadow-md ring-foreground/20">
      <CardHeader>
        <CardTitle className="text-sm">Resumen de la solicitud</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-4 overflow-y-auto">
        {secciones.map((seccion) => (
          <div
            key={seccion.titulo}
            className={cn(
              "animate-in fade-in slide-in-from-left-4 space-y-1.5 duration-300",
              // 🚦 EL VEREDICTO DEL VO.BO.: verde de marca firmado, rojo anulado. Va
              // PRIMERO para que el ambar de abajo le gane: un panel puede estar firmado y
              // tener ademas algo escrito sin guardar, y lo urgente es lo segundo.
              seccion.voBo === "dado" &&
                "rounded-md border border-vobo-dado bg-vobo-dado/10 p-2",
              seccion.voBo === "anulado" &&
                "rounded-md border border-vobo-anulado bg-vobo-anulado/10 p-2",
              // ⭐ AMBAR = "hay algo escrito en este paso que todavia NO se guardo".
              //
              // Ambar y no rojo, por lo mismo que claseFaltante() en types.ts: al usuario no
              // le fallo nada, le falta apretar Guardar en ese paso. El color sale de
              // --alerta (index.css), el mismo de un campo obligatorio vacio, para que la
              // pantalla hable un solo idioma.
              seccion.pendiente === true &&
                "rounded-md border border-alerta bg-alerta/5 p-2",
            )}
          >
            <p
              className={
                seccion.pendiente === true
                  ? "flex items-center justify-between gap-2 text-xs font-semibold tracking-wide text-alerta-texto uppercase"
                  : "flex items-center justify-between gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
              }
            >
              <span>{seccion.titulo}</span>
              {/* La marca del veredicto. Convive con "sin guardar": son dos cosas
                  distintas y las dos importan. */}
              {seccion.voBo === "dado" && (
                <span className="flex items-center gap-1 rounded border border-vobo-dado px-1.5 py-0.5 text-[10px] normal-case text-vobo-dado">
                  <CheckCircle2Icon className="size-3" />
                  Vo.Bo.
                </span>
              )}
              {seccion.voBo === "anulado" && (
                <span className="flex items-center gap-1 rounded border border-vobo-anulado px-1.5 py-0.5 text-[10px] normal-case text-vobo-anulado">
                  <XCircleIcon className="size-3" />
                  Vo.Bo. anulado
                </span>
              )}
              {seccion.pendiente === true && (
                <span className="rounded border border-alerta px-1.5 py-0.5 text-[10px] normal-case text-alerta-texto">
                  sin guardar
                </span>
              )}
            </p>
            <dl className="space-y-0.5 text-xs">
              {seccion.filas.map((fila) => (
                <div key={fila.etiqueta} className="flex items-baseline justify-between gap-2">
                  <dt className="text-muted-foreground">{fila.etiqueta}</dt>
                  <dd className="text-right font-medium">{fila.valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
