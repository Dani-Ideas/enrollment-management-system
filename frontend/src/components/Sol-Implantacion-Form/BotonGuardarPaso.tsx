import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { CheckIcon, TriangleAlertIcon } from 'lucide-react'
import type { EstadoGuardado } from './types'

// ⭐ EL BOTON DE GUARDAR DE UN PASO. Vino a reemplazar al "Finalizar y enviar" que mandaba
// los cuatro paneles juntos: ese boton, su componente y el endpoint agregado detras ya no
// existen -- cada paso se guarda solo.
//
// El componente no sabe CONTRA QUE endpoint se guarda ni como: recibe el estado ya
// calculado (estadoDePaso) y un onGuardar. Toda la decision vive en el hook.
//
// ❗ El boton se deshabilita cuando no hay NADA que guardar (`hayAlgo === false`), no
//    cuando ya esta guardado: apretar de nuevo sobre algo ya guardado es inofensivo -- las
//    filas con id se actualizan y los 1:1 son upsert -- y sirve de reintento.
export function BotonGuardarPaso({
  estado,
  onGuardar,
  etiqueta = 'Guardar este paso',
  deshabilitado = false,
}: {
  estado: EstadoGuardado
  onGuardar: () => void
  etiqueta?: string
  deshabilitado?: boolean
}) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          onClick={onGuardar}
          disabled={deshabilitado || estado.guardando || !estado.hayAlgo}
          className="w-fit"
        >
          {estado.guardando && <Spinner />}
          {etiqueta}
        </Button>

        {/* Ambar, igual que un campo obligatorio sin llenar: al usuario no le fallo nada,
            le falta mandarlo. Es el mismo aviso que el resumen muestra en su seccion. */}
        {estado.pendiente && !estado.guardando && (
          <span className="rounded border border-alerta bg-alerta/10 px-2 py-0.5 text-xs text-alerta-texto">
            Sin guardar
          </span>
        )}

        {estado.guardado && !estado.pendiente && !estado.guardando && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <CheckIcon className="size-3.5 text-primary" />
            Guardado
          </span>
        )}
      </div>

      {estado.error !== null && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertTitle>No se pudo guardar este paso</AlertTitle>
          <AlertDescription>{estado.error}</AlertDescription>
        </Alert>
      )}
    </>
  )
}
