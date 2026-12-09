import { Link } from "@tanstack/react-router"
import { useParams } from "@tanstack/react-router"
import { TriangleAlertIcon } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {

// 📊 PANEL/TABLERO -- ARCHIVO COMPLETO: la pagina del panel (ruta /solicitud/$id).
  BannerImplantacion,
  CabeceraImplantacion,
  DiffVersiones,
  HistorialCorreosEnvio,
  MetricasImplantacion,
  PanelVerificacion,
  PipelineImplantacion,
  solicitudAnteriorDemo,
  usePanelImplantacion,
  VincularImplantacionAnterior,
} from "@/components/Sol-Implantacion-Panel"

// Panel de UNA solicitud: todo de lectura. Lo editable sigue viviendo en el wizard
// (/formulario-pago), y cada boton de accion de acá lleva para allá.
export function PanelImplantacionPage({ id: idPorProp }: { id?: number } = {}) {
  // Dos montajes posibles:
  //   - la ruta /solicitud/$id, que trae el id como parametro (strict:false porque este
  //     componente tambien vive FUERA de esa ruta, y ahi Route.useParams() tiraria);
  //   - inyectado debajo del tablero, que lo pasa por prop desde ?sel=.
  // La prop gana: si esta, no hay parametro de ruta que mirar.
  const { id } = useParams({ strict: false }) as { id?: string }
  // Cuando viene de la URL puede ser cualquier cosa: se valida antes de pedir nada.
  const solicitudId = idPorProp ?? Number(id)
  const idValido = Number.isInteger(solicitudId) && solicitudId > 0
  const panel = usePanelImplantacion(idValido ? solicitudId : 0)

  if (!idValido) {
    return (
      <Alert variant="destructive">
        <TriangleAlertIcon />
        <AlertTitle>Id inválido</AlertTitle>
        <AlertDescription>"{idPorProp ?? id}" no es un número de solicitud.</AlertDescription>
      </Alert>
    )
  }

  if (panel.cargando) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Spinner />
        Cargando la solicitud #{solicitudId}…
      </div>
    )
  }

  if (panel.error !== null) {
    return (
      <Alert variant="destructive">
        <TriangleAlertIcon />
        <AlertTitle>No se pudo cargar la solicitud</AlertTitle>
        <AlertDescription>{panel.error.message}</AlertDescription>
      </Alert>
    )
  }

  if (panel.actual === null) {
    return (
      <div className="space-y-3">
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertTitle>No existe la solicitud #{solicitudId}</AlertTitle>
          <AlertDescription>
            No aparece en el listado. Puede que el id esté mal o que la hayan eliminado.
          </AlertDescription>
        </Alert>
        <Button variant="outline" nativeButton={false} render={<Link to="/solicitudes" />}>
          Volver a solicitudes
        </Button>
      </div>
    )
  }

  // La solicitud anterior REAL, si la hay: solicitudAnteriorId existe en el DTO, pero
  // desde que se sacó la cadena de etapas viene siempre null.
  const actual = panel.actual
  const anteriorReal =
    actual.solicitudAnteriorId === null
      ? null
      : ((panel.solicitudesQuery.data ?? []).find(
          (s) => s.idImplantacion === actual.solicitudAnteriorId,
        ) ?? null)

  return (
    <section className="w-full space-y-4">
      <CabeceraImplantacion panel={panel} />
      <BannerImplantacion panel={panel} />
      <PipelineImplantacion panel={panel} />

      {/* Workbench de dos columnas del ejemplo: verificación a la izquierda, historial y
          métricas a la derecha. Abajo de xl se apila, que es lo que pide el ejemplo para
          pantallas chicas. */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          <PanelVerificacion panel={panel} />
        </div>
        <div className="space-y-4 xl:col-span-4">
          <MetricasImplantacion panel={panel} />
          <HistorialCorreosEnvio panel={panel} />
        </div>

        {/* A lo ancho: un diff de dos columnas no entra en un tercio de pantalla.
            Sin anterior de verdad se ofrece relacionarla, y el diff igual se muestra
            contra la versión de ejemplo para que el bloque no quede vacío. */}
        <div className="space-y-4 xl:col-span-12">
          {anteriorReal === null && <VincularImplantacionAnterior panel={panel} />}
          <DiffVersiones
            panel={panel}
            anterior={anteriorReal ?? solicitudAnteriorDemo(actual)}
            demo={anteriorReal === null}
          />
        </div>
      </div>
    </section>
  )
}
