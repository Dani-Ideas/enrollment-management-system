import { CheckIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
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
        {/* ✅ ATAJO, el mismo que el de las filas de checklist y pruebas. IMPL_DOCUMENTO es
            1:1 con la solicitud, asi que aca hay una sola "fila" y un solo boton.
            El Checkbox de arriba se queda: es la unica forma de DESmarcar. */}
        {!disabled && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit"
            onClick={() => onCambiar({ ...valor, completo: true })}
            disabled={valor.completo}
          >
            <CheckIcon />
            {valor.completo ? "Completo" : "Marcar completo"}
          </Button>
        )}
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
