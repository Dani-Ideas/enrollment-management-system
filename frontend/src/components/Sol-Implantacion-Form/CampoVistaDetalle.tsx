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

// "Sistema · Ambiente", saltando el que todavia no se pudo resolver a texto. Los dos salen
// de VistaImplantacion, que ya los traia: aca solo se pintan.
function textoSistemaAmbiente(implantacion: VistaImplantacion): string {
  return [implantacion.sistema, implantacion.ambiente]
    .filter((texto) => texto.trim() !== '')
    .join(' · ')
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
              {/* El proyecto solo no alcanza para elegir: el mismo proyecto puede tener
                  una solicitud por sistema y por ambiente, y hasta aca se llegaba sin
                  forma de distinguirlas. Van en un segundo renglon para no empujar el
                  estado fuera de la fila en pantallas angostas. */}
              <span className="min-w-0">
                <span className="block truncate">
                  #{implantacion.id} · {implantacion.proyecto} (
                  {implantacion.version})
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {textoSistemaAmbiente(implantacion)}
                </span>
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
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
                  <p className="min-w-0 text-sm font-medium">
                    <span className="block truncate">
                      #{implantacion.id} · {implantacion.proyecto} (
                      {implantacion.version}) · {implantacion.estado}
                    </span>
                    <span className="block truncate text-xs font-normal text-muted-foreground">
                      {textoSistemaAmbiente(implantacion)}
                    </span>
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
