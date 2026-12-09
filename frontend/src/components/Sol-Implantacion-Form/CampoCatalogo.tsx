import { Field, FieldLabel } from '@/components/ui/field'
import { NativeSelect } from '@/components/ui/native-select'
import {
  claseFaltante,
  type ConsultaAmbientes,
  type ConsultaEstados,
  type ConsultaSistemas,
  type FormImplantacion,
} from './types'

// Los tres catalogos que identifican la solicitud. Cada select pide su propio tipo de
// consulta (ver ConsultaCatalogo en types.ts): asi la PK de cada catalogo la sabe
// TypeScript -- idEstado, idSistema, id -- y no un `{ id: number }` inventado aca.
export function CampoCatalogo({
  form,
  idPrefix,
  estadosQuery,
  sistemasQuery,
  ambientesQuery,
  mostrarPlaceholder = true,
  disabled = false,
  marcarFaltantes = false,
}: {
  form: FormImplantacion
  idPrefix: string
  estadosQuery: ConsultaEstados
  sistemasQuery: ConsultaSistemas
  ambientesQuery: ConsultaAmbientes
  mostrarPlaceholder?: boolean
  disabled?: boolean
  // 🎨 PALETA: prende el ambar de --alerta en los campos que siguen vacios.
  marcarFaltantes?: boolean
}) {
  // @container: las columnas dependen del ancho de ESTE bloque, no de la ventana --
  // estos campos se usan dentro de paneles y celdas de anchos muy distintos.
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-3">
        <Field>
          <FieldLabel htmlFor={`${idPrefix}-estado`}>Estado</FieldLabel>
          <form.Field name="estadoId">
            {(field) => (
              <NativeSelect
                id={`${idPrefix}-estado`}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                className={claseFaltante(
                  field.state.value === '',
                  marcarFaltantes,
                )}
                disabled={disabled}
              >
                {mostrarPlaceholder && (
                  <option value="">
                    {estadosQuery.isLoading
                      ? 'Cargando…'
                      : 'Seleccioná un estado…'}
                  </option>
                )}
                {estadosQuery.data?.map((e) => (
                  <option key={e.idEstado} value={e.idEstado}>
                    {e.estado}
                  </option>
                ))}
              </NativeSelect>
            )}
          </form.Field>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${idPrefix}-sistema`}>Sistema</FieldLabel>
          <form.Field name="sistemaId">
            {(field) => (
              <NativeSelect
                id={`${idPrefix}-sistema`}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                className={claseFaltante(
                  field.state.value === '',
                  marcarFaltantes,
                )}
                disabled={disabled}
              >
                {mostrarPlaceholder && (
                  <option value="">
                    {sistemasQuery.isLoading
                      ? 'Cargando…'
                      : 'Seleccioná un sistema…'}
                  </option>
                )}
                {sistemasQuery.data?.map((s) => (
                  <option key={s.idSistema} value={s.idSistema}>
                    {s.nombre}
                  </option>
                ))}
              </NativeSelect>
            )}
          </form.Field>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${idPrefix}-ambiente`}>Ambiente</FieldLabel>
          <form.Field name="ambienteId">
            {(field) => (
              <NativeSelect
                id={`${idPrefix}-ambiente`}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                className={claseFaltante(
                  field.state.value === '',
                  marcarFaltantes,
                )}
                disabled={disabled}
              >
                {mostrarPlaceholder && (
                  <option value="">
                    {ambientesQuery.isLoading
                      ? 'Cargando…'
                      : 'Seleccioná un ambiente…'}
                  </option>
                )}
                {ambientesQuery.data?.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nombre}
                  </option>
                ))}
              </NativeSelect>
            )}
          </form.Field>
        </Field>
      </div>
    </div>
  )
}
