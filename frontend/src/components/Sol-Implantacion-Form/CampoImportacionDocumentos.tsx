import { CheckIcon, FileUpIcon, DownloadIcon, TriangleAlertIcon, XIcon } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldLabel } from '@/components/ui/field'
import { NativeSelect } from '@/components/ui/native-select'
import { Spinner } from '@/components/ui/spinner'
import { claseFaltante, type ConsultaEstados, type ConsultaEtapas } from './types'
import { useImportacionDocumentos } from './useImportacionDocumentos'

/**
 * 📥 IMPORTAR LA GRILLA DE DOCUMENTOS DESDE UN WORD.
 *
 * El recorrido son tres pantallas en una, y el orden importa:
 *
 *   1. Descargar la plantilla .docx y subir el archivo lleno.
 *   2. ⭐ VERIFICAR lo que se chupó de la tabla. Nada está guardado todavía: acá el usuario
 *      compara contra su Word y corrige lo que haga falta.
 *   3. Confirmar. Recién ahí las filas llegan a la base.
 *
 * El .docx que sube el usuario NO se guarda: de él sólo salen los datos. El único Word que
 * vive en base es la plantilla en blanco.
 *
 * ⚠️ Esto no tiene nada que ver con IMPL_DOCUMENTO, que es el panel de arriba (el `completo`
 *    y el `comentario`). Acá se trabaja con CAT_DOCUMENTO, que es el catálogo de documentos
 *    esperados, y con IMPL_DOCUMENTO_IMPORTACION, que es la grilla importada.
 *
 * ⚠️ LA PLANTILLA ES ESTÁTICA: su tabla trae Id, Documento y Solución TI ya cargados, pero eso
 *    es un volcado de CAT_DOCUMENTO hecho a mano. No se regenera. Si se agregan documentos al
 *    catálogo, el admin tiene que rehacer el .docx y volver a subirlo — por eso la leyenda de
 *    abajo del botón de descarga, que es lo único que se lo dice al usuario.
 */
export function CampoImportacionDocumentos({
  idImplantacion,
  estadosQuery,
  etapasQuery,
  disabled = false,
}: {
  idImplantacion: number | null
  estadosQuery: ConsultaEstados
  etapasQuery: ConsultaEtapas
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
        {imp.plantilla !== null && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void imp.descargarPlantilla()}
            disabled={disabled}
          >
            <DownloadIcon />
            Descargar plantilla
          </Button>
        )}
      </div>

      {imp.plantilla !== null && (
        <p className="text-xs text-muted-foreground">
          La plantilla trae el catálogo volcado a mano y no se actualiza sola: si falta
          algún documento, pedile al administrador que la rehaga.
        </p>
      )}

      {imp.plantilla === null && (
        <Alert>
          <TriangleAlertIcon />
          <AlertTitle>No hay plantilla cargada</AlertTitle>
          <AlertDescription>
            Todavía nadie la subió, así que no hay nada para descargar. Igual
            podés importar un Word propio: alcanza con que su primera tabla
            tenga una columna <strong>Id documento</strong> o{' '}
            <strong>Documento</strong>, y opcionalmente Estado, Etapa y
            Solución TI.
          </AlertDescription>
        </Alert>
      )}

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
              // Se limpia el input para que elegir el MISMO archivo otra vez vuelva a
              // disparar onChange (si no, el navegador lo considera "sin cambios").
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
                {imp.rechazadas.length} fila
                {imp.rechazadas.length === 1 ? '' : 's'} quedó afuera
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
                    <th className="p-2 font-medium">Estado</th>
                    <th className="p-2 font-medium">Etapa</th>
                    <th className="p-2 font-medium">Solución TI</th>
                  </tr>
                </thead>
                <tbody>
                  {imp.filas.map((fila, indice) => (
                    <tr key={fila.idDocumento} className="border-b last:border-0">
                      {/* El documento no se edita: es la clave de la fila y sale del
                          catálogo, no de lo que el usuario escriba. */}
                      <td className="p-2">{fila.documento}</td>
                      <td className="p-2">
                        <NativeSelect
                          aria-label={`Estado de ${fila.documento}`}
                          value={fila.idEstado === null ? '' : String(fila.idEstado)}
                          onChange={(e) =>
                            imp.cambiarFila(indice, {
                              idEstado: e.target.value === '' ? null : Number(e.target.value),
                            })
                          }
                          disabled={disabled || estadosQuery.isLoading}
                          className={claseFaltante(fila.idEstado === null, true)}
                        >
                          <option value="">
                            {estadosQuery.isLoading ? 'Cargando…' : 'Seleccioná…'}
                          </option>
                          {estadosQuery.data?.map((es) => (
                            <option key={es.idEstado} value={es.idEstado}>
                              {es.estado}
                            </option>
                          ))}
                        </NativeSelect>
                      </td>
                      <td className="p-2">
                        {/* La ÚNICA columna que puede quedar vacía. */}
                        <NativeSelect
                          aria-label={`Etapa de ${fila.documento}`}
                          value={
                            fila.idEtapaImplantacion === null
                              ? ''
                              : String(fila.idEtapaImplantacion)
                          }
                          onChange={(e) =>
                            imp.cambiarFila(indice, {
                              idEtapaImplantacion:
                                e.target.value === '' ? null : Number(e.target.value),
                            })
                          }
                          disabled={disabled || etapasQuery.isLoading}
                        >
                          <option value="">Sin etapa</option>
                          {etapasQuery.data?.map((et) => (
                            <option key={et.id} value={et.id}>
                              {et.nombre}
                            </option>
                          ))}
                        </NativeSelect>
                      </td>
                      <td className="p-2">
                        <Checkbox
                          aria-label={`Solución TI de ${fila.documento}`}
                          checked={fila.proyectoTi}
                          onCheckedChange={(v) =>
                            imp.cambiarFila(indice, { proyectoTi: v === true })
                          }
                          disabled={disabled}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {imp.filasIncompletas > 0 && (
            <p className="text-xs text-alerta-texto">
              Faltan {imp.filasIncompletas} estado
              {imp.filasIncompletas === 1 ? '' : 's'}: el estado es obligatorio en
              todas las filas.
            </p>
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
                <th className="p-2 font-medium">Estado</th>
                <th className="p-2 font-medium">Etapa</th>
                <th className="p-2 font-medium">Solución TI</th>
              </tr>
            </thead>
            <tbody>
              {imp.importadas.map((d) => (
                <tr key={d.documento.id} className="border-b last:border-0">
                  <td className="p-2">{d.documento.documento}</td>
                  <td className="p-2">{d.estado.estado}</td>
                  <td className="p-2">{d.etapa?.nombre ?? '—'}</td>
                  <td className="p-2">{d.proyectoTi ? 'Sí' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
