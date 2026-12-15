import { Field, FieldLabel } from '@/components/ui/field'
import { NativeSelect } from '@/components/ui/native-select'
import {
  claseFaltante,
  filtrarEstadosGenerales,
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
  estadoSoloLectura = false,
  ambienteSoloLectura = false,
  marcarFaltantes = false,
}: {
  form: FormImplantacion
  idPrefix: string
  estadosQuery: ConsultaEstados
  sistemasQuery: ConsultaSistemas
  ambientesQuery: ConsultaAmbientes
  mostrarPlaceholder?: boolean
  disabled?: boolean
  // 🔒 SOLO LECTURA POR CAMPO: en el alta, estado y ambiente ya vienen decididos (el
  // estado por ID_ESTADO_INICIAL, el ambiente por la hoja del menu que se eligio), asi que
  // se muestran en gris como en "consultar" en vez de dejar cambiar algo que no se decide
  // en esta pantalla. `disabled` sigue siendo el candado de los TRES juntos.
  estadoSoloLectura?: boolean
  ambienteSoloLectura?: boolean
  // 🎨 PALETA: prende el ambar de --alerta en los campos que siguen vacios.
  marcarFaltantes?: boolean
}) {
  // Un campo se bloquea solo si YA tiene valor. Bloquearlo vacio dejaria la solicitud
  // imposible de crear: catalogoCompleto exige estado, sistema y ambiente, y hay un camino
  // real en el que el ambiente llega vacio (el menu inyecta "crear" sin ambiente cuando
  // los catalogos todavia no cargaron, ver menuSolicitudes.tsx).
  function bloqueado(soloLectura: boolean, valor: string): boolean {
    return disabled || (soloLectura && valor !== '')
  }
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
                disabled={bloqueado(estadoSoloLectura, field.state.value)}
              >
                {mostrarPlaceholder && (
                  <option value="">
                    {estadosQuery.isLoading
                      ? 'Cargando…'
                      : 'Seleccioná un estado…'}
                  </option>
                )}
                {/* Los "---CHKL" (id >= 100) son exclusivos del checklist y aca no van. */}
                {filtrarEstadosGenerales(estadosQuery.data).map((e) => (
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
                disabled={bloqueado(ambienteSoloLectura, field.state.value)}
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
