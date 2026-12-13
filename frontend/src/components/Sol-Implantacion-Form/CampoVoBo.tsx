import { CheckCircle2Icon, CircleIcon } from 'lucide-react'
import type { SolNImplantacionVOBODto } from '@/api/types'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { NativeSelect } from '@/components/ui/native-select'
import {
  estadoVoBoPorDefecto,
  filtrarEstadosVoBo,
  type ConsultaEstados,
} from './types'

// IMPL_VOBO: las tres banderas las calcula el backend al guardar, aca solo se leen. Lo
// unico que se elige a mano es el ESTADO de la revision (los estados exclusivos del
// Vo.Bo., MINIFORMEST id >= 400).
export function CampoVoBo({
  voBo,
  estadosQuery,
  onCambiarEstado,
  disabled = false,
}: {
  voBo: SolNImplantacionVOBODto | null
  estadosQuery: ConsultaEstados
  onCambiarEstado?: (idEstado: number) => void
  disabled?: boolean
}) {
  if (voBo === null) {
    return (
      <p className="text-sm text-muted-foreground">
        Todavía no se guardó ningún panel de esta solicitud.
      </p>
    )
  }

  const filas: { etiqueta: string; completo: boolean }[] = [
    { etiqueta: 'Checklist', completo: voBo.checklist },
    { etiqueta: 'Pruebas', completo: voBo.pruebas },
    { etiqueta: 'Documentación', completo: voBo.documentacion },
  ]

  const opciones = filtrarEstadosVoBo(estadosQuery.data)
  // Sin estado guardado se muestra "sin revisar" (id 400), que es como nace el Vo.Bo.: la
  // fila la crea el recalculador al guardar un panel, sin que nadie haya revisado nada.
  // Si esa fila no esta en la base, el <select> queda en el placeholder en vez de mostrar
  // un value invisible.
  const elegido =
    voBo.estado?.idEstado ?? estadoVoBoPorDefecto(estadosQuery.data)?.idEstado

  return (
    <div className="space-y-4">
      <ul className="space-y-1.5 text-sm">
        {filas.map((fila) => (
          <li key={fila.etiqueta} className="flex items-center gap-2">
            {fila.completo ? (
              <CheckCircle2Icon className="size-4 text-primary" />
            ) : (
              <CircleIcon className="size-4 text-muted-foreground" />
            )}
            {fila.etiqueta}
          </li>
        ))}
      </ul>

      <Field>
        <FieldLabel htmlFor="vobo-estado">Estado del Vo.Bo.</FieldLabel>
        <NativeSelect
          id="vobo-estado"
          value={elegido === undefined ? '' : String(elegido)}
          onChange={(e) => {
            const id = Number(e.target.value)
            if (Number.isNaN(id) || onCambiarEstado === undefined) return
            onCambiarEstado(id)
          }}
          disabled={disabled || estadosQuery.isLoading || opciones.length === 0}
        >
          {elegido === undefined && (
            <option value="">
              {estadosQuery.isLoading ? 'Cargando…' : 'Seleccioná…'}
            </option>
          )}
          {opciones.map((e) => (
            <option key={e.idEstado} value={e.idEstado}>
              {e.estado}
            </option>
          ))}
        </NativeSelect>
        <FieldDescription>
          Esto es la revisión, y se elige a mano: no la calcula el backend.
        </FieldDescription>
      </Field>
    </div>
  )
}
