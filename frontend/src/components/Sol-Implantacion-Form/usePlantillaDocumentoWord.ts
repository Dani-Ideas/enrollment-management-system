import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  archivoABase64,
  descargarPlantillaDocumentoWord,
  guardarPlantillaDocumentoWord,
  PLANTILLA_DOCUMENTO_WORD_QUERY,
} from '@/api/client'

/**
 * 📝 LA PLANTILLA .DOCX: bajarla y reemplazarla.
 *
 * Va en su propio hook, separado de useImportacionDocumentos, por dos motivos:
 *
 *   - la plantilla NO depende de la solicitud. Es una sola para todo el sistema, así que no
 *     tiene sentido que su estado cuelgue del hook de una importación concreta;
 *   - así el botón de descarga puede vivir en CampoDocumentacion, arriba de todo, y no
 *     enterrado adentro del panel de importación. Dos componentes pueden usar este hook sin
 *     pisarse: lo único que comparten es la query, y de eso se encarga la caché de TanStack.
 *
 * ❗ SUBIR LA PLANTILLA ES UNA TAREA DE ADMINISTRACIÓN, y este proyecto no tiene ni login ni
 *    roles, así que no hay forma de restringirlo: cualquiera que llegue a la pantalla puede
 *    reemplazarla. Queda acá igual porque la alternativa era peor -- el único camino para
 *    cargarla era un PUT a mano con el archivo en base64, con lo cual en la práctica NADIE
 *    podía bajarse la plantilla nunca. Cuando haya roles, esto se esconde.
 */
export function usePlantillaDocumentoWord() {
  const queryClient = useQueryClient()
  const plantillaQuery = useQuery(PLANTILLA_DOCUMENTO_WORD_QUERY)

  const subirMutation = useMutation({
    mutationFn: async (archivo: File) => {
      const archivoBase64 = await archivoABase64(archivo)
      return guardarPlantillaDocumentoWord({ nombreArchivo: archivo.name, archivoBase64 })
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PLANTILLA_DOCUMENTO_WORD_QUERY.queryKey })
    },
  })

  /** Dispara la descarga sin sacar al usuario de la pantalla. */
  const descargarMutation = useMutation({
    mutationFn: async () => {
      const plantilla = plantillaQuery.data
      if (!plantilla) {
        throw new Error('No hay plantilla cargada')
      }
      const blob = await descargarPlantillaDocumentoWord(plantilla.id)
      const url = URL.createObjectURL(blob)
      const enlace = document.createElement('a')
      enlace.href = url
      enlace.download = plantilla.nombreArchivo
      enlace.click()
      // Sin esto el blob queda retenido hasta que se recargue la página.
      URL.revokeObjectURL(url)
    },
  })

  return {
    plantilla: plantillaQuery.data ?? null,
    cargando: plantillaQuery.isLoading,
    descargando: descargarMutation.isPending,
    subiendo: subirMutation.isPending,
    error:
      mensajeDe(descargarMutation.error) ?? mensajeDe(subirMutation.error),
    descargar: () => descargarMutation.mutate(),
    subir: (archivo: File) => subirMutation.mutate(archivo),
  }
}

function mensajeDe(error: unknown): string | null {
  if (error === null || error === undefined) return null
  return error instanceof Error ? error.message : String(error)
}
