import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
// 🐯 Monta la importación desde Word y la descarga de la plantilla estática.
import { CampoImportacionDocumentos } from "./CampoImportacionDocumentos"

import { COLUMNAS, type DocumentoEditable } from "./types"

export function CampoDocumentacion({
  idPrefix,
  valor,
  onCambiar,
  idImplantacion,
  disabled = false,
}: {
  idPrefix: string
  valor: DocumentoEditable
  onCambiar: (nuevo: DocumentoEditable) => void
  idImplantacion: number | null
  disabled?: boolean
}) {
  const idCompleto = `${idPrefix}-doc-completo`

  return (
    <div className="space-y-4">
      {/* ---------- 1. IMPL_DOCUMENTO ---------- */}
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

      {/* ---------- 3. LA IMPORTACIÓN ---------- */}
      <CampoImportacionDocumentos
        idImplantacion={idImplantacion}
        disabled={disabled}
      />
    </div>
  )
}
