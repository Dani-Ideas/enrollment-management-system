import { useState } from 'react'
import { CheckIcon, ListPlusIcon, SaveIcon, Trash2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { Spinner } from '@/components/ui/spinner'
import {
  COLUMNAS,
  estadoTerminalChecklist,
  filtrarEstadosChecklist,
  type ChecklistFilaEditable,
  type ConsultaEstados,
  type ConsultaEtapas,
  type ConsultaResponsables,
  type PlantillasChecklistApi,
} from './types'

// Las filas de IMPL_CHECKLIST.
//
// `onCambiar` es GENERICO sobre la fila editable, no `(…, valor: string)`: los tres
// catalogos de una fila se guardan como el OBJETO del catalogo (asi lo pide el DTO), y los
// otros cinco campos como string. Con una firma `valor: string` el select de etapa no
// compilaba, y con `valor: any` compilaba y mentia.
//
// Que los catalogos sean `| null` en la fila editable es lo que hace legal el
// `etapaSeleccionada ?? null` de abajo: null es "todavia sin elegir", y filaChecklistADto()
// (types.ts) descarta la fila si al enviar sigue sin elegirse.
export function CampoRegistroChecklist({
  items,
  onAgregar,
  onCambiar,
  onQuitar,
  etapasQuery,
  estadosQuery,
  responsablesQuery,
  disabled = false,
  plantillas,
}: {
  items: ChecklistFilaEditable[]
  onAgregar: () => void
  onCambiar: <K extends keyof ChecklistFilaEditable>(
    indice: number,
    campo: K,
    valor: ChecklistFilaEditable[K],
  ) => void
  onQuitar: (indice: number) => void
  etapasQuery: ConsultaEtapas
  estadosQuery: ConsultaEstados
  responsablesQuery: ConsultaResponsables
  disabled?: boolean
  // 📋 PLANTILLAS (prop opcional a proposito): sin ella el editor es el de siempre, que es
  // lo que usan las vistas de solo lectura.
  plantillas?: PlantillasChecklistApi
}) {
  // ✅ El estado que el boton de cada fila escribe. Se resuelve UNA vez para todas las
  // filas: es el mismo catalogo. null = el catalogo no trajo ningun terminal, y entonces el
  // boton queda apagado en lugar de escribir un id inventado.
  const terminal = estadoTerminalChecklist(estadosQuery.data)

  const [plantillaElegida, setPlantillaElegida] = useState('')
  const [nombreNuevo, setNombreNuevo] = useState('')
  const [arquitecturaNueva, setArquitecturaNueva] = useState('')

  const ofrecePlantillas = !disabled && plantillas !== undefined
  // 👀 Mientras no haya endpoints, el bloque se dibuja apagado con el motivo a la vista.
  const apagado = plantillas?.noDisponible ?? null

  return (
    <div className="space-y-3">
      {ofrecePlantillas && (
        <div className="space-y-2 rounded-md border border-dashed p-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Field>
              <FieldLabel>Plantilla</FieldLabel>
              <div className="flex gap-2">
                <NativeSelect
                  value={plantillaElegida}
                  onChange={(e) => setPlantillaElegida(e.target.value)}
                  className="min-w-0 flex-1"
                  disabled={apagado !== null}
                >
                  <option value="">
                    {plantillas.query.isLoading ? 'Cargando…' : 'Seleccioná…'}
                  </option>
                  {plantillas.query.data?.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} ({p.cantidadFilas})
                    </option>
                  ))}
                </NativeSelect>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => plantillas.aplicar(Number(plantillaElegida))}
                  disabled={
                    apagado !== null ||
                    plantillaElegida === '' ||
                    plantillas.trabajando
                  }
                  className="w-fit shrink-0"
                >
                  <ListPlusIcon />
                  Agregar filas
                </Button>
              </div>
            </Field>
            <Field>
              <FieldLabel>Guardar estas filas como plantilla</FieldLabel>
              <div className="flex gap-2">
                <Input
                  value={nombreNuevo}
                  onChange={(e) => setNombreNuevo(e.target.value)}
                  placeholder="Nombre de la plantilla"
                  className="min-w-0 flex-1"
                  disabled={apagado !== null}
                />
                <NativeSelect
                  value={arquitecturaNueva}
                  onChange={(e) => setArquitecturaNueva(e.target.value)}
                  className="min-w-0 flex-1"
                  disabled={apagado !== null}
                >
                  <option value="">Arquitectura…</option>
                  {plantillas.arquitecturas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nombre}
                    </option>
                  ))}
                </NativeSelect>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    plantillas.guardar(nombreNuevo, arquitecturaNueva, items)
                  }
                  disabled={
                    apagado !== null ||
                    nombreNuevo.trim() === '' ||
                    arquitecturaNueva === '' ||
                    items.length === 0 ||
                    plantillas.trabajando
                  }
                  className="w-fit shrink-0"
                >
                  {plantillas.trabajando && <Spinner />}
                  <SaveIcon />
                  Guardar
                </Button>
              </div>
            </Field>
          </div>
          {apagado !== null && (
            <p className="text-sm text-muted-foreground">{apagado}</p>
          )}
          {plantillas.error !== null && (
            <p className="text-sm text-destructive">{plantillas.error}</p>
          )}
          {plantillas.error === null && plantillas.guardada !== null && (
            <p className="text-sm text-muted-foreground">
              Plantilla «{plantillas.guardada}» guardada.
            </p>
          )}
        </div>
      )}

      {items.map((item, indice) => (
        <div key={indice} className="space-y-2 rounded-md border p-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Field>
              <FieldLabel>Sección</FieldLabel>
              <Input
                value={item.seccion}
                onChange={(e) => onCambiar(indice, 'seccion', e.target.value)}
                maxLength={COLUMNAS.checklist.seccion}
                disabled={disabled}
              />
            </Field>
            <Field>
              <FieldLabel>Actividad</FieldLabel>
              <Input
                value={item.actividad}
                onChange={(e) => onCambiar(indice, 'actividad', e.target.value)}
                maxLength={COLUMNAS.checklist.actividad}
                disabled={disabled}
              />
            </Field>
            <Field>
              <FieldLabel>Descripción</FieldLabel>
              <Input
                value={item.descripcion}
                onChange={(e) =>
                  onCambiar(indice, 'descripcion', e.target.value)
                }
                maxLength={COLUMNAS.checklist.descripcion}
                disabled={disabled}
              />
            </Field>
            <Field>
              <FieldLabel>Conexión</FieldLabel>
              <Input
                value={item.conexion}
                onChange={(e) => onCambiar(indice, 'conexion', e.target.value)}
                maxLength={COLUMNAS.checklist.conexion}
                disabled={disabled}
              />
            </Field>
            <Field>
              <FieldLabel>Etapa</FieldLabel>
              <NativeSelect
                value={
                  item.idEtapaImplantacion === null
                    ? ''
                    : String(item.idEtapaImplantacion.id)
                }
                onChange={(e) => {
                  const id = Number(e.target.value)
                  const elegida =
                    etapasQuery.data?.find((et) => et.id === id) ?? null
                  onCambiar(indice, 'idEtapaImplantacion', elegida)
                }}
                disabled={disabled || etapasQuery.isLoading}
              >
                <option value="">
                  {etapasQuery.isLoading ? 'Cargando…' : 'Seleccioná…'}
                </option>
                {etapasQuery.data?.map((et) => (
                  <option key={et.id} value={et.id}>
                    {et.nombre}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field>
              <FieldLabel>Estado</FieldLabel>
              <NativeSelect
                value={item.idEstado === null ? '' : String(item.idEstado.idEstado)}
                onChange={(e) => {
                  const id = Number(e.target.value)
                  const elegido =
                    estadosQuery.data?.find((es) => es.idEstado === id) ?? null
                  onCambiar(indice, 'idEstado', elegido)
                }}
                disabled={disabled || estadosQuery.isLoading}
              >
                <option value="">
                  {estadosQuery.isLoading ? 'Cargando…' : 'Seleccioná…'}
                </option>
                {/* ✅ Solo los estados propios del checklist (MINIFORMEST id >= 100,
                    los "---CHKL"). Ver filtrarEstadosChecklist en types.ts. */}
                {filtrarEstadosChecklist(estadosQuery.data).map((es) => (
                  <option key={es.idEstado} value={es.idEstado}>
                    {es.estado}
                  </option>
                ))}
              </NativeSelect>
              {/* ✅ ATAJO DE LA FILA. Deja esta fila en el estado terminal, que es lo unico
                  que el recalculador del Vo.Bo. cuenta como hecho. No guarda: el guardado
                  sigue siendo el boton del paso, igual que cualquier otro cambio. */}
              {!disabled && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-fit"
                  onClick={() => onCambiar(indice, 'idEstado', terminal)}
                  disabled={
                    terminal === null ||
                    item.idEstado?.idEstado === terminal.idEstado
                  }
                >
                  <CheckIcon />
                  {terminal !== null && item.idEstado?.idEstado === terminal.idEstado
                    ? 'Completo'
                    : 'Marcar completo'}
                </Button>
              )}
            </Field>
            <Field>
              <FieldLabel>Responsable</FieldLabel>
              <NativeSelect
                value={
                  item.idResponsable === null
                    ? ''
                    : String(item.idResponsable.idResponsable)
                }
                onChange={(e) => {
                  const id = Number(e.target.value)
                  const elegido =
                    responsablesQuery.data?.find(
                      (r) => r.idResponsable === id,
                    ) ?? null
                  onCambiar(indice, 'idResponsable', elegido)
                }}
                disabled={disabled || responsablesQuery.isLoading}
              >
                <option value="">
                  {responsablesQuery.isLoading ? 'Cargando…' : 'Seleccioná…'}
                </option>
                {responsablesQuery.data?.map((r) => (
                  <option key={r.idResponsable} value={r.idResponsable}>
                    {r.nombreLargo}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field>
              <FieldLabel>Comentario (opcional)</FieldLabel>
              <Input
                value={item.comentario}
                onChange={(e) => onCambiar(indice, 'comentario', e.target.value)}
                maxLength={COLUMNAS.checklist.comentario}
                disabled={disabled}
              />
            </Field>
          </div>
          {/*
            🚫 QUITAR SOLO EN FILAS QUE TODAVIA NO SE GUARDARON (id === null). No hay DELETE
               en este proyecto: sacar de la pantalla una fila que ya esta en la base no la
               borra de ningun lado, solo la esconde -- vuelve en la proxima carga y mientras
               tanto sigue contando para el Vo.Bo. Es preferible no ofrecer el boton que
               ofrecer uno que miente. Mismo criterio que en CampoRegistroPruebas.
          */}
          {!disabled && item.id === null && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onQuitar(indice)}
            >
              <Trash2Icon />
              Quitar fila
            </Button>
          )}
        </div>
      ))}
      {!disabled && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAgregar}
          className="w-fit"
        >
          <ListPlusIcon />
          Agregar fila de checklist
        </Button>
      )}
      {disabled && items.length === 0 && (
        <p className="text-sm text-muted-foreground">Sin filas de checklist.</p>
      )}
    </div>
  )
}
