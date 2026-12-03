import { Field, FieldLabel } from "@/components/ui/field"
import { NativeSelect } from "@/components/ui/native-select"
import { claseFaltante } from "./types"
import type { SolImplantacionFormApi } from "./useSolImplantacionForm"

interface CatalogoResponsable {
  data: { id: number; nombreLargo: string }[] | undefined
  isLoading: boolean
}

// Los TRES roles de responsable de una solicitud de implantacion. Salen todos del mismo
// catalogo (CAT_RESPONSABLE): lo que los distingue es el rol, no la lista. Por eso las
// columnas de la tabla son ID_MINIFORMRESP_PROYECTO / _DESARROLLO / _IMPLANTACION, y los
// campos se llaman igual que esas columnas.
const ROLES: { campo: "responsableProyectoId" | "responsableDesarrolloId" | "responsableImplantacionId"; etiqueta: string; sufijoId: string }[] = [
  { campo: "responsableProyectoId", etiqueta: "Responsable de Proyecto", sufijoId: "resp-proyecto" },
  { campo: "responsableDesarrolloId", etiqueta: "Responsable de Desarrollo", sufijoId: "resp-desarrollo" },
  { campo: "responsableImplantacionId", etiqueta: "Responsable de Implantación", sufijoId: "resp-implantacion" },
]

export function CampoResponsables({
  form,
  idPrefix,
  responsablesQuery,
  mostrarPlaceholder = true,
  disabled = false,
  marcarFaltantes = false,
}: {
  form: SolImplantacionFormApi["form"]
  idPrefix: string
  responsablesQuery: CatalogoResponsable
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
        {ROLES.map((rol) => (
          <Field key={rol.campo}>
            <FieldLabel htmlFor={`${idPrefix}-${rol.sufijoId}`}>{rol.etiqueta}</FieldLabel>
            <form.Field name={rol.campo}>
              {(field) => (
                <NativeSelect
                  id={`${idPrefix}-${rol.sufijoId}`}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  className={claseFaltante(field.state.value === "", marcarFaltantes)}
                  disabled={disabled}
                >
                  {mostrarPlaceholder && (
                    <option value="">{responsablesQuery.isLoading ? "Cargando…" : "Seleccioná…"}</option>
                  )}
                  {responsablesQuery.data?.map((r) => (
                    <option key={r.id} value={r.id}>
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
