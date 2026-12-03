import { Field, FieldLabel } from "@/components/ui/field"
import { NativeSelect } from "@/components/ui/native-select"
import { claseFaltante } from "./types"
import type { SolImplantacionFormApi } from "./useSolImplantacionForm"

interface Catalogo {
  data: { id: number; estado?: string; nombre?: string }[] | undefined
  isLoading: boolean
}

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
  form: SolImplantacionFormApi["form"]
  idPrefix: string
  estadosQuery: Catalogo
  sistemasQuery: Catalogo
  ambientesQuery: Catalogo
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
                className={claseFaltante(field.state.value === "", marcarFaltantes)}
                disabled={disabled}
              >
                {mostrarPlaceholder && (
                  <option value="">{estadosQuery.isLoading ? "Cargando…" : "Seleccioná un estado…"}</option>
                )}
                {estadosQuery.data?.map((e) => (
                  <option key={e.id} value={e.id}>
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
                className={claseFaltante(field.state.value === "", marcarFaltantes)}
                disabled={disabled}
              >
                {mostrarPlaceholder && (
                  <option value="">{sistemasQuery.isLoading ? "Cargando…" : "Seleccioná un sistema…"}</option>
                )}
                {sistemasQuery.data?.map((s) => (
                  <option key={s.id} value={s.id}>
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
                className={claseFaltante(field.state.value === "", marcarFaltantes)}
                disabled={disabled}
              >
                {mostrarPlaceholder && (
                  <option value="">{ambientesQuery.isLoading ? "Cargando…" : "Seleccioná un ambiente…"}</option>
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
