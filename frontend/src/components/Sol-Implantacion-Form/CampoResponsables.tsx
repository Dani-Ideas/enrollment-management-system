import type { CatResponsableDto } from '@/api/types'
import { Field, FieldLabel } from '@/components/ui/field'
import { NativeSelect } from '@/components/ui/native-select'
import {
  claseFaltante,
  filtrarJefes,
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
  // 👔 ¿Solo jefes? (ver ID_TIPO_ROL_JEFE en types.ts). Es una propiedad de la fila y
  // no un `if` por etiqueta: el dia que Desarrollo tambien lo pida, se cambia el booleano.
  soloJefes: boolean
}[] = [
  {
    campo: 'responsableProyectoId',
    etiqueta: 'Responsable de Proyecto',
    sufijoId: 'resp-proyecto',
    soloJefes: true,
  },
  {
    campo: 'responsableDesarrolloId',
    etiqueta: 'Responsable de Desarrollo',
    sufijoId: 'resp-desarrollo',
    soloJefes: false,
  },
  {
    campo: 'responsableImplantacionId',
    etiqueta: 'Responsable de Implantación',
    sufijoId: 'resp-implantacion',
    soloJefes: false,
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
  // Las <option> de UN select, ya filtradas si ese rol pide jefes.
  function opcionesDe(
    soloJefes: boolean,
    valorActual: string,
  ): CatResponsableDto[] {
    const todos = responsablesQuery.data ?? []
    if (!soloJefes) return todos

    const jefes = filtrarJefes(todos)
    // El valor YA GUARDADO se dibuja siempre, aunque el filtro lo deje afuera: una
    // solicitud vieja puede tener un empleado como responsable de proyecto, y sin su
    // <option> el select se veria vacio y al guardar perderia el dato sin avisar.
    if (
      valorActual === '' ||
      jefes.some((r) => String(r.idResponsable) === valorActual)
    ) {
      return jefes
    }
    const actual = todos.find((r) => String(r.idResponsable) === valorActual)
    return actual === undefined ? jefes : [actual, ...jefes]
  }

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
                  {opcionesDe(rol.soloJefes, field.state.value).map((r) => (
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
