// 🐯 IMPORTACIÓN DE DOCUMENTOS DESDE WORD: la pantalla de verificar y confirmar.
import { DownloadIcon } from "lucide-react"
import { CheckIcon, FileUpIcon, TriangleAlertIcon, XIcon } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { useImportacionDocumentos } from './useImportacionDocumentos'

const ARCHIVO_PLANTILLA = "plantilla-documentos.docx"
export function CampoImportacionDocumentos({
  idImplantacion,
  disabled = false,
}: {
  idImplantacion: number | null
  disabled?: boolean
}) {
  const imp = useImportacionDocumentos(idImplantacion)

  if (idImplantacion === null) {
    return (
      <p className="text-sm text-muted-foreground">
        Guardá la solicitud antes de importar documentos.
      </p>
    )
  }

  return (
    <div className="space-y-3 rounded-md border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-medium">Importar documentos desde Word</h4>
        <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={
              <a
                href={`${import.meta.env.BASE_URL}${ARCHIVO_PLANTILLA}`}
                download={ARCHIVO_PLANTILLA}
              />
            }
          >
            <DownloadIcon />
            Descargar plantilla
          </Button>
      </div>

      {/* ---------- PASO 1: subir ---------- */}
      {imp.estado === 'vacio' && (
        <Field>
          <FieldLabel htmlFor="importacion-docx">Archivo .docx</FieldLabel>
          <input
            id="importacion-docx"
            type="file"
            accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="block w-full text-sm file:mr-3 file:rounded-md file:border file:border-input file:bg-background file:px-3 file:py-1.5 file:text-sm"
            disabled={disabled || imp.leyendo}
            onChange={(e) => {
              const archivo = e.target.files?.[0]
              e.target.value = ''
              if (archivo) imp.previsualizar(archivo)
            }}
          />
          {imp.leyendo && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Spinner /> Leyendo la tabla del documento…
            </p>
          )}
        </Field>
      )}

      {imp.error !== null && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertTitle>No se pudo leer el documento</AlertTitle>
          <AlertDescription>{imp.error}</AlertDescription>
        </Alert>
      )}

      {/* ---------- PASO 2: verificar ---------- */}
      {imp.estado === 'verificando' && (
        <div className="space-y-3">
          <Alert>
            <FileUpIcon />
            <AlertTitle>Revisá lo que se leyó de {imp.nombreArchivo}</AlertTitle>
            <AlertDescription>
              Todavía no se guardó nada. Compará estas filas con tu documento y
              corregí lo que haga falta; recién cuando confirmes se mandan a la
              base.
            </AlertDescription>
          </Alert>

          {imp.rechazadas.length > 0 && (
            <Alert variant="destructive">
              <TriangleAlertIcon />
              <AlertTitle>
                {imp.rechazadas.length === 1
                  ? '1 fila quedó afuera'
                  : `${imp.rechazadas.length} filas quedaron afuera`}
              </AlertTitle>
              <AlertDescription>
                <ul className="list-inside list-disc space-y-0.5">
                  {imp.rechazadas.map((r) => (
                    <li key={`${r.numeroFila}-${r.documento}`}>
                      Fila {r.numeroFila}
                      {r.documento.trim() !== '' && ` (“${r.documento}”)`}:{' '}
                      {r.motivo}
                    </li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {imp.filas.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="p-2 font-medium">Documento</th>
                    <th className="p-2 font-medium">Completo</th>
                    <th className="p-2 font-medium">Estado</th>
                    <th className="p-2 font-medium">Etapa</th>
                    <th className="p-2 font-medium">Solución TI</th>
                  </tr>
                </thead>
                <tbody>
                  {imp.filas.map((fila, indice) => (
                    <tr key={fila.idDocumento} className="border-b last:border-0">
                      <td className="p-2">{fila.documento}</td>
                      <td className="p-2">
                        <Checkbox
                          aria-label={`${fila.documento} completo`}
                          checked={fila.completo}
                          onCheckedChange={(v) =>
                            imp.cambiarFila(indice, { completo: v === true })
                          }
                          disabled={disabled}
                        />
                      </td>
                      <td className="p-2 text-muted-foreground">
                        {fila.estado.trim() === '' ? '—' : fila.estado}
                      </td>
                      <td className="p-2 text-muted-foreground">
                        {fila.etapa.trim() === '' ? '—' : fila.etapa}
                      </td>
                      <td className="p-2 text-muted-foreground">
                        {fila.solucionTi.trim() === '' ? '—' : fila.solucionTi}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-xs text-muted-foreground">
                Estado, Etapa y Solución TI se leen del Word pero todavía no se guardan:
                la tabla de documentos sólo registra si cada uno está completo, y eso se
                marca acá. Se muestran para que verifiques que la lectura salió bien.
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={imp.confirmar}
              disabled={disabled || !imp.sePuedeConfirmar}
            >
              {imp.guardando ? <Spinner /> : <CheckIcon />}
              Confirmar e importar
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={imp.descartar}
              disabled={disabled || imp.guardando}
            >
              <XIcon />
              Descartar
            </Button>
          </div>
        </div>
      )}

      {/* ---------- PASO 3: ya está ---------- */}
      {imp.estado === 'guardado' && (
        <Alert>
          <CheckIcon />
          <AlertTitle>Importación guardada</AlertTitle>
          <AlertDescription>
            Se guardaron {imp.importadas.length} documento
            {imp.importadas.length === 1 ? '' : 's'} en la solicitud.
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={imp.descartar}
              disabled={disabled}
            >
              Importar otro documento
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Lo que la solicitud ya tiene, venga de esta importación o de una anterior. */}
      {imp.estado !== 'verificando' && imp.importadas.length > 0 && (
        <div className="overflow-x-auto">
          <p className="mb-1 text-xs text-muted-foreground">
            Documentos ya importados en esta solicitud
          </p>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="p-2 font-medium">Documento</th>
                <th className="p-2 font-medium">Completo</th>
                <th className="p-2 font-medium">Solución TI</th>
              </tr>
            </thead>
            <tbody>
              {imp.importadas.map((d) => (
                <tr key={d.documento.idDocumento} className="border-b last:border-0">
                  <td className="p-2">{d.documento.documento}</td>
                  <td className="p-2">{d.completo ? 'Sí' : 'No'}</td>
                  <td className="p-2">{d.documento.proyectoTi ? 'Sí' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
