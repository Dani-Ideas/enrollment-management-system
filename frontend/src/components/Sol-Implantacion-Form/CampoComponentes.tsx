import { ListPlusIcon, Trash2Icon, TriangleAlertIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { CLASE_FALTANTE, componenteValido, type CampoComponente, type ComponenteEditable } from "./types"

// Una fila de la tabla de componentes de la solicitud. Misma forma que los otros editores
// 1:N de esta carpeta (CampoRegistroChecklist, CampoRegistroPruebas): una tarjeta por
// fila, con los campos etiquetados en grilla y un onCambiar POR NOMBRE DE CAMPO.
//
// Antes esto era un solo <Input> por fila y onCambiar(indice, valor), sin decir que campo
// se cambiaba: con esa firma la fila no podia tener mas de una columna. Agregar las
// columnas que falten de la tabla real es ahora sumar una entrada a COLUMNAS y un campo a
// ComponenteEditable; nada mas cambia.
const COLUMNAS: { campo: CampoComponente; etiqueta: string; placeholder: string; ancho?: string }[] = [
  { campo: "nombre", etiqueta: "Nombre", placeholder: "Ej. Servicio de facturación" },
  { campo: "version", etiqueta: "Versión", placeholder: "Ej. 2.1.0" },
  // Las tres son NOT NULL, pero la descripcion se lleva el ancho completo porque es la
  // unica que suele pasar de un par de palabras.
  { campo: "descripcion", etiqueta: "Descripción", placeholder: "Qué cambia este componente", ancho: "sm:col-span-2" },
]

export function CampoComponentes({
  items,
  onAgregar,
  onCambiar,
  onQuitar,
  descripcionAyuda,
  cargando = false,
  marcarFaltantes = false,
  disabled = false,
}: {
  items: ComponenteEditable[]
  onAgregar: () => void
  onCambiar: (indice: number, campo: CampoComponente, valor: string) => void
  onQuitar: (indice: number) => void
  descripcionAyuda: string
  cargando?: boolean
  // 🎨 PALETA: prende el ambar de --alerta cuando no hay ningun componente valido.
  marcarFaltantes?: boolean
  disabled?: boolean
}) {
  // REGLA DE NEGOCIO: la solicitud necesita al menos un componente. Una fila en blanco no
  // cuenta: se descarta al enviar, y el backend responde 409 si igual llega sin ninguno.
  const hayAlMenosUno = items.some(componenteValido)
  const falta = !hayAlMenosUno && !cargando

  return (
    <Field className={falta && marcarFaltantes ? "rounded-lg border border-alerta bg-alerta/5 p-3" : undefined}>
      <FieldLabel>
        Componentes de la solicitud <span className="text-alerta-texto">*</span>
      </FieldLabel>
      <FieldDescription>{descripcionAyuda}</FieldDescription>
      {cargando && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner /> Cargando los componentes de la solicitud…
        </div>
      )}

      <div className="space-y-2">
        {items.map((item, indice) => (
          <div key={item.id ?? `nuevo-${indice}`} className="space-y-2 rounded-md border p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium">
                Componente {indice + 1}
                {/* El id real solo existe despues de que el backend inserto la fila. */}
                {item.id !== null && <span className="ml-1 text-muted-foreground">· #{item.id}</span>}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => onQuitar(indice)}
                disabled={disabled}
                aria-label={`Quitar componente ${indice + 1}`}
              >
                <Trash2Icon />
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {COLUMNAS.map((col) => (
                <Field key={col.campo} className={col.ancho}>
                  <FieldLabel>{col.etiqueta}</FieldLabel>
                  <Input
                    value={item[col.campo]}
                    onChange={(e) => onCambiar(indice, col.campo, e.target.value)}
                    disabled={disabled}
                    placeholder={col.placeholder}
                    // Solo se marca la PRIMERA fila: con que una tenga texto la regla ya
                    // se cumple, asi que pintar todas las vacias seria pedir de mas.
                    className={
                      falta && marcarFaltantes && indice === 0 && item[col.campo].trim() === ""
                        ? CLASE_FALTANTE
                        : undefined
                    }
                    required={indice === 0}
                  />
                </Field>
              ))}
            </div>
          </div>
        ))}
      </div>

      {falta && marcarFaltantes && (
        <p className="flex items-center gap-1.5 text-sm text-alerta-texto">
          <TriangleAlertIcon className="size-4 shrink-0" />
          Cargá al menos un componente con su descripción: sin eso la solicitud no se puede crear.
        </p>
      )}
      <Button type="button" variant="outline" size="sm" onClick={onAgregar} disabled={disabled} className="w-fit">
        <ListPlusIcon />
        Agregar componente
      </Button>
    </Field>
  )
}
