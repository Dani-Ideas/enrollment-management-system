import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  claseFaltante,
  COLUMNAS,
  soloVersion,
  type FormImplantacion,
} from "./types"

export function CampoDatosProyecto({
  form,
  idPrefix,
  mostrarEjemplos = true,
  disabled = false,
  marcarFaltantes = false,
}: {
  form: FormImplantacion
  idPrefix: string
  mostrarEjemplos?: boolean
  disabled?: boolean
  // 🎨 PALETA: prende el ambar de --alerta en los campos que siguen vacios.
  marcarFaltantes?: boolean
}) {
  // De los cinco campos, el UNICO opcional es la fecha real (FECHA_IMPLANTACION_REAL es la
  // unica fecha nullable: la solicitud todavia no se implanto).
  //
  // PROYECTO es VARCHAR(255) y VERSION VARCHAR(50) -- de ahi los maxLength. DESCRIPCION es
  // CLOB, asi que no lleva limite; la columna acepta null pero la pantalla la pide igual.
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-3">
        <Field>
          <FieldLabel htmlFor={`${idPrefix}-proyecto`}>Proyecto</FieldLabel>
          <form.Field name="proyecto">
            {(field) => (
              <Input
                id={`${idPrefix}-proyecto`}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                className={claseFaltante(field.state.value.trim() === "", marcarFaltantes)}
                disabled={disabled}
                placeholder={mostrarEjemplos ? "Ej. Migración de facturación" : undefined}
                maxLength={COLUMNAS.solicitud.proyecto}
                required
              />
            )}
          </form.Field>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${idPrefix}-version`}>Versión</FieldLabel>
          <form.Field name="version">
            {(field) => (
              <Input
                id={`${idPrefix}-version`}
                type="text"
                inputMode="numeric"
                pattern="[0-9.]*"
                value={field.state.value}
                onChange={(e) => field.handleChange(soloVersion(e.target.value))}
                onBlur={field.handleBlur}
                className={claseFaltante(field.state.value.trim() === "", marcarFaltantes)}
                disabled={disabled}
                placeholder={mostrarEjemplos ? "Ej. 1.0.0" : undefined}
                maxLength={COLUMNAS.solicitud.version}
                required
              />
            )}
          </form.Field>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${idPrefix}-fecha-planteada`}>Fecha planteada</FieldLabel>
          <form.Field name="fechaPlanteada">
            {(field) => (
              <Input
                id={`${idPrefix}-fecha-planteada`}
                type="datetime-local"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                className={claseFaltante(field.state.value === "", marcarFaltantes)}
                disabled={disabled}
                required
              />
            )}
          </form.Field>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${idPrefix}-fecha-real`}>Fecha real (opcional)</FieldLabel>
          <form.Field name="fechaReal">
            {(field) => (
              <Input
                id={`${idPrefix}-fecha-real`}
                type="datetime-local"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                disabled={disabled}
              />
            )}
          </form.Field>
        </Field>
        <Field className="@md:col-span-2 @3xl:col-span-3">
          <FieldLabel htmlFor={`${idPrefix}-descripcion`}>Descripción</FieldLabel>
          <form.Field name="descripcion">
            {(field) => (
              <Textarea
                id={`${idPrefix}-descripcion`}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                className={claseFaltante(field.state.value.trim() === "", marcarFaltantes)}
                disabled={disabled}
                placeholder={
                  mostrarEjemplos
                    ? "Ej. Qué se implanta, qué componentes se tocan y qué impacto tiene en el servicio"
                    : undefined
                }
                required
              />
            )}
          </form.Field>
        </Field>
      </div>
    </div>
  )
}
