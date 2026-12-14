import type { Ref } from "react"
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
            className={
              // ⭐ AMBAR = "hay algo escrito en este paso que todavia NO se guardo".
              //
              // Ambar y no rojo, por lo mismo que claseFaltante() en types.ts: al usuario no
              // le fallo nada, le falta apretar Guardar en ese paso. El color sale de
              // --alerta (index.css), el mismo de un campo obligatorio vacio, para que la
              // pantalla hable un solo idioma.
              seccion.pendiente === true
                ? "animate-in fade-in slide-in-from-left-4 space-y-1.5 rounded-md border border-alerta bg-alerta/5 p-2 duration-300"
                : "animate-in fade-in slide-in-from-left-4 space-y-1.5 duration-300"
            }
          >
            <p
              className={
                seccion.pendiente === true
                  ? "flex items-center justify-between gap-2 text-xs font-semibold tracking-wide text-alerta-texto uppercase"
                  : "flex items-center justify-between gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
              }
            >
              <span>{seccion.titulo}</span>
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
