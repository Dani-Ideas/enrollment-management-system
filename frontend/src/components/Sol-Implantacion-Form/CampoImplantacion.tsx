import { SaveIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { NativeSelect } from '@/components/ui/native-select'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import type { CatEstadoDto, SolNImplantacionResultadoDto } from '@/api/types'

import { claseFaltante, COLUMNAS, filtrarEstadosImplantacion } from './types'

/**
 * 🚦 Paso de implantacion: mueve el estado de la solicitud y apila el cambio en el historial.
 *
 * Presentacional, como el resto de los Campo*: el estado, la query y la mutacion viven en
 * useSolImplantacionForm. Lo unico que decide aca es que se ve.
 *
 * El estado VIGENTE que se muestra arriba sale de SOL_N_IMPLANTACION (prop `estadoVigente`),
 * no de la ultima fila del historial: son dos fuentes distintas a proposito, y si alguna vez
 * no coinciden es que un cambio se guardo a medias.
 */
export function CampoImplantacion({
  idPrefix,
  estadoVigente,
  estados,
  cargandoEstados,
  estadoId,
  onCambiarEstado,
  comentario,
  onCambiarComentario,
  historial,
  cargandoHistorial,
  onGuardar,
  guardando,
  listoParaGuardar,
  marcarFaltantes = false,
  disabled = false,
  motivoBloqueo,
}: {
  idPrefix: string
  estadoVigente: string | null
  estados: CatEstadoDto[] | undefined
  cargandoEstados: boolean
  estadoId: string
  onCambiarEstado: (valor: string) => void
  comentario: string
  onCambiarComentario: (valor: string) => void
  // 🪓 El historial del slice de resultado.
  historial: SolNImplantacionResultadoDto[]
  cargandoHistorial: boolean
  onGuardar: () => void
  guardando: boolean
  listoParaGuardar: boolean
  marcarFaltantes?: boolean
  disabled?: boolean
  // 🚦 Por que esta apagado el editor. Se dibuja arriba de todo, porque tres controles
  // grises sin explicacion se leen como pantalla rota y no como regla del flujo.
  motivoBloqueo?: string
}) {
  const idEstado = `${idPrefix}-impl-estado`
  const idComentario = `${idPrefix}-impl-comentario`

  return (
    <div className="@container space-y-4">
      <dl className="text-sm">
        <dt className="text-muted-foreground">Estado actual de la solicitud</dt>
        <dd className="font-medium">{estadoVigente ?? 'sin definir'}</dd>
      </dl>

      {/* Ambar y no rojo: al usuario no le fallo nada, le falta completar algo -- el mismo
          criterio que el "Sin guardar" de BotonGuardarPaso y que claseFaltante(). */}
      {disabled && motivoBloqueo !== undefined && (
        <p className="rounded border border-alerta bg-alerta/10 px-3 py-2 text-xs text-alerta-texto">
          {motivoBloqueo}
        </p>
      )}

      {/* 🖥️ DOS COLUMNAS EN PC: el alta del cambio de estado a la izquierda y el
          historial a la derecha. Apilados, el historial quedaba debajo de todo el
          formulario y habia que scrollear para comparar lo que se va a registrar con lo
          que ya se registro, que es justo la comparacion que uno quiere hacer aca.
          @container mide este panel, no la ventana: al costado va el resumen. */}
      <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-2">
        <div className="space-y-4">
          <Field>
            <FieldLabel htmlFor={idEstado}>Nuevo estado</FieldLabel>
            <NativeSelect
              id={idEstado}
              value={estadoId}
              onChange={(e) => onCambiarEstado(e.target.value)}
              disabled={disabled || cargandoEstados}
              className={claseFaltante(estadoId === '', marcarFaltantes)}
            >
              <option value="">
                {cargandoEstados ? 'Cargando…' : 'Seleccioná…'}
              </option>
              {/* Solo el tramo de implantacion (MINIFORMEST 300-303). Falla abierto si la base
                  todavia no tiene esas filas: ver filtrarEstadosImplantacion en types.ts. */}
              {filtrarEstadosImplantacion(estados).map((es) => (
                <option key={es.idEstado} value={es.idEstado}>
                  {es.estado}
                </option>
              ))}
            </NativeSelect>
          </Field>

          <Field>
            <FieldLabel htmlFor={idComentario}>Comentario</FieldLabel>
            {/* COMENTARIO es NOT NULL, asi que no alcanza con elegir el estado. */}
            <Textarea
              id={idComentario}
              value={comentario}
              maxLength={COLUMNAS.resultado.comentario}
              rows={3}
              onChange={(e) => onCambiarComentario(e.target.value)}
              disabled={disabled}
              className={claseFaltante(comentario.trim() === '', marcarFaltantes)}
            />
            <p className="text-xs text-muted-foreground">
              {comentario.length}/{COLUMNAS.resultado.comentario}
            </p>
          </Field>

          <Button
            type="button"
            onClick={onGuardar}
            disabled={disabled || guardando || !listoParaGuardar}
          >
            {guardando ? <Spinner /> : <SaveIcon />}
            Registrar cambio de estado
          </Button>
        </div>

        <div className="space-y-2 @3xl:border-l @3xl:pl-4">
          <h4 className="text-sm font-medium">Historial de cambios</h4>
          {cargandoHistorial ? (
            <Spinner />
          ) : historial.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Todavía no hay cambios registrados.
            </p>
          ) : (
            <ol className="space-y-2">
              {/* Mas reciente primero. El backend los manda por id ascendente, que ES el orden
                  cronologico porque el id sale de una secuencia; se da vuelta solo para verlo. */}
              {[...historial].reverse().map((fila) => (
                <li
                  key={fila.id}
                  className="rounded-md border px-3 py-2 text-sm"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-medium">{fila.idEstado?.estado ?? '—'}</span>
                    <span className="text-xs text-muted-foreground">
                      {fila.fechaRegistro}
                    </span>
                  </div>
                  <p className="text-muted-foreground">{fila.comentario}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  )
}
