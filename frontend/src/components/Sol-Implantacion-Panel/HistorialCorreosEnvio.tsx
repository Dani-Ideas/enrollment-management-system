import { useQuery } from "@tanstack/react-query"
import { MailIcon } from "lucide-react"
import { historialCorreos } from "@/api/notificaciones"
import { correosDemo } from "./datosFicticios"
import { Card } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import type { PanelImplantacionApi } from "./usePanelImplantacion"

// 📧 CORREOS DE AVISO -- ARCHIVO COMPLETO: los correos mandados para esta solicitud.
//
// FICTICIO: no hay endpoint de notificaciones todavia, asi que la lista sale de dos
// lados, y los dos son de mentira:
//   - correosDemo(): tres correos HARDCODEADOS (datosFicticios.ts), para que el bloque se
//     vea con contenido sin tener que mandar nada antes;
//   - historialCorreos(): lo que se mando de verdad desde el wizard EN ESTA MISMA PESTAÑA
//     (api/notificaciones.ts lo guarda en una lista en memoria), que va primero por ser lo
//     mas nuevo. Al recargar, eso se pierde; los demo quedan.
//
// Cuando exista el GET, se borra el import de datosFicticios y cambia la queryFn: el
// resto del componente no se entera.

function fechaLegible(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString()
}

export function HistorialCorreosEnvio({ panel }: { panel: PanelImplantacionApi }) {
  const solicitudId = panel.actual?.idImplantacion ?? null
  const correosQuery = useQuery({
    queryKey: ["correos", solicitudId] as const,
    queryFn: () => historialCorreos(solicitudId),
    enabled: solicitudId !== null,
    staleTime: 10 * 1000,
  })

  const solicitud = panel.actual
  // Lo realmente mandado en esta sesion arriba, los hardcodeados abajo.
  const correos = [
    ...(correosQuery.data ?? []),
    ...(solicitud === null ? [] : correosDemo(solicitud.idImplantacion)),
  ]

  return (
    <Card className="gap-3 px-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold">
          <MailIcon className="size-4" />
          Correos enviados
        </h3>
        <span className="text-xs text-muted-foreground">{correos.length}</span>
      </div>

      {correosQuery.isLoading && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner /> Cargando…
        </p>
      )}

      <ul className="space-y-2">
        {correos.map((c) => (
          <li key={c.id} className="rounded-lg border p-2.5">
            <p className="truncate text-xs font-medium">{c.asunto}</p>
            <p className="truncate text-xs text-muted-foreground">Para: {c.para}</p>
            <p className="text-xs text-muted-foreground">
              {fechaLegible(c.fecha)} · paso {c.paso} · plantilla {c.plantilla}
            </p>
          </li>
        ))}
      </ul>
    </Card>
  )
}
