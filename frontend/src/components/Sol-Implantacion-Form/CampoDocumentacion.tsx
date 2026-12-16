import { DownloadIcon, TriangleAlertIcon, UploadIcon } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { CampoImportacionDocumentos } from "./CampoImportacionDocumentos"
import { usePlantillaDocumentoWord } from "./usePlantillaDocumentoWord"
import {
  COLUMNAS,
  type ConsultaEstados,
  type ConsultaEtapas,
  type DocumentoEditable,
} from "./types"

/**
 * El paso de documentación. Son TRES cosas que comparten pantalla, en este orden:
 *
 *   1. IMPL_DOCUMENTO: el panel 1:1 de la solicitud, `completo` + `comentario`;
 *   2. la PLANTILLA .docx: bajarla (y reemplazarla, que es tarea de administración);
 *   3. la IMPORTACIÓN de la grilla, que trabaja con CAT_DOCUMENTO e
 *      IMPL_DOCUMENTO_IMPORTACION.
 *
 * ⚠️ No se mezclan. CAT_DOCUMENTO es un catálogo de documentos esperados; IMPL_DOCUMENTO es
 *    el documento real de esta solicitud. Comparten la palabra "documento" y nada más.
 *
 * ⭐ LA DESCARGA VA ACÁ ARRIBA Y NO ADENTRO DEL PANEL DE IMPORTACIÓN, a propósito: el usuario
 *    necesita el archivo ANTES de tener nada que importar, y el panel de abajo depende de que
 *    la solicitud ya esté guardada. La plantilla no depende de la solicitud -- es una sola
 *    para todo el sistema -- así que se puede bajar siempre, incluso en un alta.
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
  const plantilla = usePlantillaDocumentoWord()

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

      {/* ---------- 2. LA PLANTILLA ---------- */}
      <div className="space-y-2 rounded-md border p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-medium">Plantilla de documentos (.docx)</h4>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={plantilla.descargar}
            /* Se deshabilita, no se esconde: así el usuario ve que la descarga existe y
               puede leer abajo por qué no está disponible todavía. Esconder el botón fue el
               primer intento y dejaba la pantalla sin explicación. */
            disabled={
              disabled ||
              plantilla.plantilla === null ||
              plantilla.cargando ||
              plantilla.descargando
            }
          >
            {plantilla.descargando ? <Spinner /> : <DownloadIcon />}
            Descargar plantilla
          </Button>
        </div>

        {plantilla.plantilla !== null && (
          <p className="text-xs text-muted-foreground">
            {plantilla.plantilla.nombreArchivo} ·{" "}
            {Math.max(1, Math.round(plantilla.plantilla.tamanoBytes / 1024))} KB ·
            subida el {plantilla.plantilla.fechaCarga}. Trae el catálogo volcado a
            mano y no se actualiza sola: si falta algún documento, hay que
            rehacerla y volver a subirla.
          </p>
        )}

        {plantilla.plantilla === null && !plantilla.cargando && (
          <p className="text-xs text-alerta-texto">
            Todavía no hay ninguna plantilla cargada, así que no hay nada para
            descargar. Subí el .docx acá abajo y queda disponible para todos.
          </p>
        )}

        {/* ❗ Esto es administración y no hay roles en el proyecto, así que no se puede
            restringir. Está igual porque sin esto el único modo de cargar la plantilla era
            un PUT a mano con el archivo en base64, y en la práctica nadie podía bajársela. */}
        <Field>
          <FieldLabel htmlFor="plantilla-docx">
            {plantilla.plantilla === null
              ? "Subir plantilla"
              : "Reemplazar plantilla"}
          </FieldLabel>
          <input
            id="plantilla-docx"
            type="file"
            accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="block w-full text-sm file:mr-3 file:rounded-md file:border file:border-input file:bg-background file:px-3 file:py-1.5 file:text-sm"
            disabled={disabled || plantilla.subiendo}
            onChange={(e) => {
              const archivo = e.target.files?.[0]
              // Se limpia para que elegir el MISMO archivo otra vez vuelva a disparar
              // onChange: si no, el navegador lo considera "sin cambios".
              e.target.value = ""
              if (archivo) plantilla.subir(archivo)
            }}
          />
          {plantilla.subiendo && (
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Spinner /> Subiendo la plantilla…
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            <UploadIcon className="mr-1 inline size-3" />
            La anterior no se borra: queda inactiva.
          </p>
        </Field>

        {plantilla.error !== null && (
          <Alert variant="destructive">
            <TriangleAlertIcon />
            <AlertTitle>No se pudo con la plantilla</AlertTitle>
            <AlertDescription>{plantilla.error}</AlertDescription>
          </Alert>
        )}
      </div>

      <Separator />

      {/* ---------- 3. LA IMPORTACIÓN ---------- */}
      <CampoImportacionDocumentos
        idImplantacion={idImplantacion}
        estadosQuery={estadosQuery}
        etapasQuery={etapasQuery}
        disabled={disabled}
      />
    </div>
  )
}
