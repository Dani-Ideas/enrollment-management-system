import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { CampoImportacionDocumentos } from "./CampoImportacionDocumentos"
import {
  COLUMNAS,
  type ConsultaEstados,
  type ConsultaEtapas,
  type DocumentoEditable,
} from "./types"

/**
 * El paso de documentación. Son DOS cosas distintas que comparten pantalla:
 *
 *   - arriba, IMPL_DOCUMENTO: el panel 1:1 de la solicitud, `completo` + `comentario`;
 *   - abajo, la importación de la grilla de documentos desde un Word, que trabaja con
 *     CAT_DOCUMENTO e IMPL_DOCUMENTO_IMPORTACION.
 *
 * ⚠️ No se mezclan. CAT_DOCUMENTO es un catálogo de documentos esperados; IMPL_DOCUMENTO es
 *    el documento real de esta solicitud. Comparten la palabra "documento" y nada más.
 *
 * `idImplantacion` llega como prop y puede ser null: en un alta todavía no hay solicitud a la
 * que colgarle la importación, y el bloque de abajo lo dice en vez de romperse.
 */
export function CampoDocumentacion({
  idPrefix,
  valor,
  onCambiar,
  idImplantacion,
  estadosQuery,
  etapasQuery,
  disabled = false,
}: {
  idPrefix: string
  valor: DocumentoEditable
  onCambiar: (nuevo: DocumentoEditable) => void
  idImplantacion: number | null
  estadosQuery: ConsultaEstados
  etapasQuery: ConsultaEtapas
  disabled?: boolean
}) {
  const idCompleto = `${idPrefix}-doc-completo`
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Field orientation="horizontal">
          <Checkbox
            id={idCompleto}
            checked={valor.completo}
            onCheckedChange={(v) => onCambiar({ ...valor, completo: v === true })}
            disabled={disabled}
          />
          <FieldLabel htmlFor={idCompleto}>Documentación completa</FieldLabel>
        </Field>
        <Field>
          {/* IMPL_DOCUMENTO.COMENTARIO es VARCHAR(100) NOT NULL: no alcanza con tildar
              "completa". */}
          <FieldLabel htmlFor={`${idPrefix}-doc-comentario`}>Comentario</FieldLabel>
          <Input
            id={`${idPrefix}-doc-comentario`}
            value={valor.comentario}
            onChange={(e) => onCambiar({ ...valor, comentario: e.target.value })}
            maxLength={COLUMNAS.documento.comentario}
            required
            disabled={disabled}
          />
        </Field>
      </div>

      <Separator />

      <CampoImportacionDocumentos
        idImplantacion={idImplantacion}
        estadosQuery={estadosQuery}
        etapasQuery={etapasQuery}
        disabled={disabled}
      />
    </div>
  )
}
