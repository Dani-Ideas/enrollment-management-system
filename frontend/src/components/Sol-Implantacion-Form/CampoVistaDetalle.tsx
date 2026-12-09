import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { DetalleImplantacion } from './DetalleImplantacion'
import type { VistaImplantacion } from './types'

// La lista de solicitudes, en dos modos. Un union discriminado y no props opcionales: en
// "seleccionar" onSeleccionar es OBLIGATORIO y detalleAbiertoId no existe, y al reves.
type Props =
  | {
      modo: 'detalle'
      implantaciones: VistaImplantacion[]
      cargando?: boolean
      detalleAbiertoId: number | null
      onAlternarDetalle: (id: number) => void
    }
  | {
      modo: 'seleccionar'
      implantaciones: VistaImplantacion[]
      cargando?: boolean
      onSeleccionar: (id: number) => void
    }

export function CampoVistaDetalle(props: Props) {
  const { implantaciones, cargando = false } = props

  return (
    <div className="space-y-2">
      {cargando && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner /> Cargando lista…
        </div>
      )}

      {props.modo === 'seleccionar'
        ? implantaciones.map((implantacion) => (
            <button
              key={implantacion.id}
              type="button"
              onClick={() => props.onSeleccionar(implantacion.id)}
              className="flex w-full items-center justify-between rounded-lg border border-input p-3 text-left text-sm hover:border-primary/40 hover:bg-primary/5"
            >
              <span>
                #{implantacion.id} · {implantacion.proyecto} (
                {implantacion.version})
              </span>
              <span className="text-xs text-muted-foreground">
                {implantacion.estado}
              </span>
            </button>
          ))
        : implantaciones.map((implantacion) => {
            const abierto = props.detalleAbiertoId === implantacion.id
            return (
              <div
                key={implantacion.id}
                className="rounded-lg border border-input p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">
                    #{implantacion.id} · {implantacion.proyecto} (
                    {implantacion.version}) · {implantacion.estado}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => props.onAlternarDetalle(implantacion.id)}
                    className="shrink-0"
                  >
                    {abierto ? <ChevronUpIcon /> : <ChevronDownIcon />}
                    Ver detalle
                  </Button>
                </div>
                {abierto && (
                  <div className="mt-3 border-t border-dashed border-input pt-3">
                    <DetalleImplantacion implantacion={implantacion} />
                  </div>
                )}
              </div>
            )
          })}
    </div>
  )
}
