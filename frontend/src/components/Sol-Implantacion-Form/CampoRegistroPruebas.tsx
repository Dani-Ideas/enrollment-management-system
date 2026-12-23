import { CheckIcon, ListPlusIcon, Trash2Icon, TriangleAlertIcon } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import {
  COLUMNAS,
  estadoTerminalPruebas,
  filtrarEstadosGenerales,
  tiposPruebaRepetidos,
  type ConsultaEstados,
  type ConsultaTiposPrueba,
  type PruebaItemEditable,
  type ValorPrueba,
} from './types'

// Las filas de IMPL_PRUEBAS.
//
// `onCambiar` recibe ValorPrueba (string | number | null) y no string: los dos selects
// guardan el ID del catalogo como NUMBER, porque asi lo pide el DTO de request, y "" (sin
// elegir) se guarda como null. Declarar `valor: string` era el error: el componente
// mandaba un number y su propia firma decia que no podia.
export function CampoRegistroPruebas({
  items,
  onAgregar,
  onCambiar,
  onQuitar,
  estadosQuery,
  tiposPruebaQuery,
  disabled = false,
}: {
  items: PruebaItemEditable[]
  onAgregar: () => void
  onCambiar: (
    indice: number,
    campo: keyof PruebaItemEditable,
    valor: ValorPrueba,
  ) => void
  onQuitar: (indice: number) => void
  estadosQuery: ConsultaEstados
  tiposPruebaQuery: ConsultaTiposPrueba
  disabled?: boolean
}) {
  // Un <select> siempre habla en string: null y number se traducen aca y en ningun otro lado.
  function aTexto(id: number | null): string {
    return id === null ? '' : String(id)
  }
  function aId(texto: string): number | null {
    return texto === '' ? null : Number(texto)
  }

  // ✅ El estado terminal del tramo general, el que mira el recalculador del Vo.Bo.
  // null = el catalogo no lo trajo; el boton queda apagado.
  const terminal = estadoTerminalPruebas(estadosQuery.data)

  // 🔑 (ID_IMPLANTACION, ID_TIPO_PRUEBA) es la CLAVE PRIMARIA de IMPL_PRUEBAS.
  //
  // ⚠️ Este aviso importa MAS que antes. Cuando la pareja era un UNIQUE sobre una PK
  //    sustituta, dos filas del mismo tipo reventaban con violacion de constraint a mitad
  //    del envio: feo, pero el usuario se enteraba. Ahora el guardado es un upsert por esa
  //    clave, asi que la segunda fila PISA a la primera en silencio.
  const repetidos = tiposPruebaRepetidos(items)
  const nombreTipo = (id: number): string =>
    tiposPruebaQuery.data?.find((t) => t.id === id)?.nombre ?? `#${id}`

  return (
    <div className="space-y-3">
      {repetidos.length > 0 && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertTitle>Hay tipos de prueba repetidos</AlertTitle>
          <AlertDescription>
            Una solicitud sólo puede tener una fila por tipo de prueba. Está dos
            veces: {repetidos.map(nombreTipo).join(', ')}.
          </AlertDescription>
        </Alert>
      )}
      {items.map((item, indice) => (
        <div key={indice} className="space-y-2 rounded-md border p-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Field>
              <FieldLabel>Tipo de prueba</FieldLabel>
              {/*
                🔒 SE BLOQUEA EN CUANTO LA FILA SE GUARDA, y no es una restriccion de
                   producto: el tipo de prueba es parte de la CLAVE PRIMARIA de la fila.
                   Cambiarselo a una fila que ya esta en la base no la actualiza -- crea otra
                   fila y deja la vieja donde estaba. Y como en este proyecto no hay DELETE,
                   esa fila vieja queda ahi para siempre, contando para el Vo.Bo.
              */}
              <NativeSelect
                value={aTexto(item.idTipoPrueba)}
                onChange={(e) =>
                  onCambiar(indice, 'idTipoPrueba', aId(e.target.value))
                }
                disabled={disabled || item.guardada}
              >
                <option value="">
                  {tiposPruebaQuery.isLoading ? 'Cargando…' : 'Seleccioná…'}
                </option>
                {tiposPruebaQuery.data?.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nombre}
                  </option>
                ))}
              </NativeSelect>
              {item.guardada && !disabled && (
                <p className="text-xs text-muted-foreground">
                  El tipo no se puede cambiar: identifica la fila. Para otro
                  tipo, agregá una prueba nueva.
                </p>
              )}
            </Field>
            <Field>
              <FieldLabel>Estado</FieldLabel>
              <NativeSelect
                value={aTexto(item.idEstado)}
                onChange={(e) =>
                  onCambiar(indice, 'idEstado', aId(e.target.value))
                }
                disabled={disabled}
              >
                <option value="">
                  {estadosQuery.isLoading ? 'Cargando…' : 'Seleccioná…'}
                </option>
                {/* Los "---CHKL" (id >= 100) son exclusivos del checklist y aca no van. */}
                {filtrarEstadosGenerales(estadosQuery.data).map((e) => (
                  <option key={e.idEstado} value={e.idEstado}>
                    {e.estado}
                  </option>
                ))}
              </NativeSelect>
              {/* ✅ ATAJO DE LA FILA, el mismo que el del checklist: marca el terminal y
                  nada mas. Aca el <select> guarda el ID pelado, no el objeto. */}
              {!disabled && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-fit"
                  onClick={() =>
                    onCambiar(indice, 'idEstado', terminal?.idEstado ?? null)
                  }
                  disabled={
                    terminal === null || item.idEstado === terminal.idEstado
                  }
                >
                  <CheckIcon />
                  {terminal !== null && item.idEstado === terminal.idEstado
                    ? 'Completo'
                    : 'Marcar completo'}
                </Button>
              )}
            </Field>
            <Field>
              <FieldLabel>Ruta</FieldLabel>
              <Input
                value={item.ruta}
                onChange={(e) => onCambiar(indice, 'ruta', e.target.value)}
                maxLength={COLUMNAS.prueba.ruta}
                required
                disabled={disabled}
              />
            </Field>
            <Field>
              <FieldLabel>Alcance</FieldLabel>
              <Input
                value={item.alcance}
                onChange={(e) => onCambiar(indice, 'alcance', e.target.value)}
                maxLength={COLUMNAS.prueba.alcance}
                required
                disabled={disabled}
              />
            </Field>
            <Field>
              <FieldLabel>Resultado</FieldLabel>
              <Input
                value={item.resultado}
                onChange={(e) => onCambiar(indice, 'resultado', e.target.value)}
                maxLength={COLUMNAS.prueba.resultado}
                required
                disabled={disabled}
              />
            </Field>
            {/* NO es opcional: IMPL_PRUEBAS.COMENTARIO es VARCHAR(100) NOT NULL. En el
                checklist si lo es -- es la diferencia entre las dos tablas. */}
            <Field>
              <FieldLabel>Comentario</FieldLabel>
              <Input
                value={item.comentario}
                onChange={(e) => onCambiar(indice, 'comentario', e.target.value)}
                maxLength={COLUMNAS.prueba.comentario}
                required
                disabled={disabled}
              />
            </Field>
          </div>
          {/*
            🚫 QUITAR SOLO EN FILAS QUE TODAVIA NO SE GUARDARON. No hay DELETE en este
               proyecto: sacar de la pantalla una fila que ya esta en la base no la borra de
               ningun lado, solo la esconde -- y vuelve a aparecer en la proxima carga,
               mientras tanto sigue contando para el Vo.Bo. Es preferible no ofrecer el boton
               que ofrecer uno que miente.
          */}
          {!disabled && !item.guardada && (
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
          Agregar prueba
        </Button>
      )}
      {disabled && items.length === 0 && (
        <p className="text-sm text-muted-foreground">Sin pruebas registradas.</p>
      )}
    </div>
  )
}
