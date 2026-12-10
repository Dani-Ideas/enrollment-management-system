import { Field, FieldLabel } from '@/components/ui/field'
import { NativeSelect } from '@/components/ui/native-select'
import {
  claseFaltante,
  type ConsultaResponsables,
  type FormImplantacion,
} from './types'

// Los TRES roles de responsable de una solicitud. Salen todos del MISMO catalogo
// (CAT_RESPONSABLE): lo que los distingue es el rol, no la lista. Por eso las columnas son
// ID_RESP_PROYECTO / _DESARROLLO / _IMPLANTACION y los campos se llaman igual.
const ROLES: {
  campo:
    | 'responsableProyectoId'
    | 'responsableDesarrolloId'
    | 'responsableImplantacionId'
  etiqueta: string
  sufijoId: string
}[] = [
  {
    campo: 'responsableProyectoId',
    etiqueta: 'Responsable de Proyecto',
    sufijoId: 'resp-proyecto',
  },
  {
    campo: 'responsableDesarrolloId',
    etiqueta: 'Responsable de Desarrollo',
    sufijoId: 'resp-desarrollo',
  },
  {
    campo: 'responsableImplantacionId',
    etiqueta: 'Responsable de Implantación',
    sufijoId: 'resp-implantacion',
  },
]

export function CampoResponsables({
  form,
  idPrefix,
  responsablesQuery,
  mostrarPlaceholder = true,
  disabled = false,
  marcarFaltantes = false,
}: {
  form: FormImplantacion
  idPrefix: string
  responsablesQuery: ConsultaResponsables
  mostrarPlaceholder?: boolean
  disabled?: boolean
  // 🎨 PALETA: prende el ambar de --alerta en los campos que siguen vacios.
  marcarFaltantes?: boolean
}) {
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-3">
        {ROLES.map((rol) => (
          <Field key={rol.campo}>
            <FieldLabel htmlFor={`${idPrefix}-${rol.sufijoId}`}>
              {rol.etiqueta}
            </FieldLabel>
            <form.Field name={rol.campo}>
              {(field) => (
                <NativeSelect
                  id={`${idPrefix}-${rol.sufijoId}`}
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
                      {responsablesQuery.isLoading
                        ? 'Cargando…'
                        : 'Seleccioná…'}
                    </option>
                  )}
                  {responsablesQuery.data?.map((r) => (
                    <option key={r.idResponsable} value={r.idResponsable}>
                      {r.nombreLargo}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </form.Field>
          </Field>
        ))}
      </div>
    </div>
  )
}
