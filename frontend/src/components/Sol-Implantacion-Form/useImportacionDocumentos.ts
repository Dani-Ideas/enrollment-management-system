import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  archivoABase64,
  CATALOGOS_GENERALES_QUERY,
  confirmarImportacionDocumentos,
  descargarPlantillaDocumentoWord,
  fetchDocumentosImportados,
  PLANTILLA_DOCUMENTO_WORD_QUERY,
  previsualizarImportacionDocumentos,
} from '@/api/client'
import type {
  FilaRechazadaImportacionDto,
  SolNImplantacionDocumentoImportacionDto,
  SolNImplantacionDocumentoImportacionRequestDto,
} from '@/api/types'

/**
 * 📥 LA IMPORTACIÓN DE DOCUMENTOS DESDE WORD, EN TRES ESTADOS.
 *
 *   'vacio'       -- todavía no se subió nada
 *   'verificando' -- se leyó el .docx y las filas están en pantalla para que el usuario las
 *                    compare contra su Word. **Nada está guardado.**
 *   'guardado'    -- el usuario dio el visto bueno y las filas se escribieron
 *
 * ⭐ EL PASO 'verificando' ES EL PUNTO DE TODO ESTO. El backend chupa la tabla del .docx y
 *    devuelve lo que entendió, pero no escribe: si la lectura salió torcida -- una celda mal
 *    tipeada, una columna corrida -- el usuario lo ve y lo arregla ACÁ, antes de que toque la
 *    base. Sin ese paso, y sin DELETE en este proyecto, una importación mal leída ensuciaría
 *    la solicitud para siempre.
 *
 * Vive en su propio hook y no dentro de useSolImplantacionForm a propósito: son tres queries
 * y dos mutaciones que sólo le sirven a este panel, y meterlas en el hook grande (que ya pasa
 * las mil líneas) no las haría más fáciles de seguir. El criterio de CLAUDE.md que importa se
 * respeta igual: la lógica está en un hook y los Campo* siguen siendo presentacionales.
 */
export type EstadoImportacion = 'vacio' | 'verificando' | 'guardado'

/** Una fila en revisión: lo que vino del Word, ya editable por el usuario. */
export interface FilaEnRevision {
  idDocumento: number
  documento: string
  proyectoTi: boolean
  idEstado: number | null
  idEtapaImplantacion: number | null
}

export function useImportacionDocumentos(idImplantacion: number | null) {
  const queryClient = useQueryClient()

  const [estado, setEstado] = useState<EstadoImportacion>('vacio')
  const [filas, setFilas] = useState<FilaEnRevision[]>([])
  const [rechazadas, setRechazadas] = useState<FilaRechazadaImportacionDto[]>([])
  const [nombreArchivo, setNombreArchivo] = useState<string | null>(null)

  // CAT_DOCUMENTO viene dentro del bundle de catálogos generales, no por su propio GET: así
  // la pantalla no hace un viaje extra por un catálogo que ya llega con los demás.
  const catalogosQuery = useQuery(CATALOGOS_GENERALES_QUERY)
  const plantillaQuery = useQuery(PLANTILLA_DOCUMENTO_WORD_QUERY)

  // Lo que la solicitud YA tiene importado. Se pide aparte de la previsualización: son cosas
  // distintas -- esto está en la base, aquello todavía no.
  const importadasQuery = useQuery({
    queryKey: ['documentosImportados', idImplantacion],
    queryFn: () => fetchDocumentosImportados(idImplantacion as number),
    enabled: idImplantacion !== null,
  })

  // --- PASO 1: leer el .docx. No escribe nada. ---
  const previsualizarMutation = useMutation({
    mutationFn: async (archivo: File) => {
      if (idImplantacion === null) {
        throw new Error('Todavía no hay una solicitud a la que colgarle la importación')
      }
      const archivoBase64 = await archivoABase64(archivo)
      return previsualizarImportacionDocumentos({
        idImplantacion,
        nombreArchivo: archivo.name,
        archivoBase64,
      })
    },
    onSuccess: (datos, archivo) => {
      setFilas(datos.filas.map(aFilaEnRevision))
      setRechazadas(datos.rechazadas)
      setNombreArchivo(archivo.name)
      // Aunque no haya entrado ninguna fila válida se pasa a 'verificando': el usuario tiene
      // que poder leer por qué se rechazaron.
      setEstado('verificando')
    },
  })

  // --- PASO 2: guardar lo que el usuario verificó. ---
  const confirmarMutation = useMutation({
    mutationFn: (listas: SolNImplantacionDocumentoImportacionRequestDto[]) =>
      confirmarImportacionDocumentos({
        idImplantacion: idImplantacion as number,
        filas: listas,
      }),
    onSuccess: () => {
      setEstado('guardado')
      void queryClient.invalidateQueries({ queryKey: ['documentosImportados', idImplantacion] })
    },
  })

  function cambiarFila(indice: number, cambio: Partial<FilaEnRevision>) {
    setFilas((previo) =>
      previo.map((f, i) => (i === indice ? { ...f, ...cambio } : f)),
    )
  }

  /** Una fila sin estado no se puede guardar: ID_MINIFORMEST es NOT NULL. */
  function filaCompleta(f: FilaEnRevision): boolean {
    return f.idEstado !== null
  }

  const filasIncompletas = filas.filter((f) => !filaCompleta(f)).length
  const sePuedeConfirmar =
    estado === 'verificando' &&
    filas.length > 0 &&
    filasIncompletas === 0 &&
    !confirmarMutation.isPending

  function confirmar() {
    if (idImplantacion === null) return
    confirmarMutation.mutate(
      filas.filter(filaCompleta).map((f) => ({
        idImplantacion,
        idDocumento: f.idDocumento,
        idEstado: f.idEstado as number,
        idEtapaImplantacion: f.idEtapaImplantacion,
        proyectoTi: f.proyectoTi,
      })),
    )
  }

  function descartar() {
    setFilas([])
    setRechazadas([])
    setNombreArchivo(null)
    setEstado('vacio')
    previsualizarMutation.reset()
    confirmarMutation.reset()
  }

  /** Dispara la descarga de la plantilla sin sacar al usuario de la pantalla. */
  async function descargarPlantilla() {
    const plantilla = plantillaQuery.data
    if (!plantilla) return
    const blob = await descargarPlantillaDocumentoWord(plantilla.id)
    const url = URL.createObjectURL(blob)
    const enlace = document.createElement('a')
    enlace.href = url
    enlace.download = plantilla.nombreArchivo
    enlace.click()
    // Sin esto el blob queda retenido hasta que se recargue la página.
    URL.revokeObjectURL(url)
  }

  return {
    estado,
    filas,
    rechazadas,
    nombreArchivo,
    filasIncompletas,
    sePuedeConfirmar,
    documentos: catalogosQuery.data?.lstCatDocumento ?? [],
    plantilla: plantillaQuery.data ?? null,
    importadas: importadasQuery.data ?? [],
    leyendo: previsualizarMutation.isPending,
    guardando: confirmarMutation.isPending,
    error: mensajeDe(previsualizarMutation.error) ?? mensajeDe(confirmarMutation.error),
    previsualizar: (archivo: File) => previsualizarMutation.mutate(archivo),
    cambiarFila,
    confirmar,
    descartar,
    descargarPlantilla,
  }
}

function aFilaEnRevision(d: SolNImplantacionDocumentoImportacionDto): FilaEnRevision {
  return {
    idDocumento: d.documento.id,
    documento: d.documento.documento,
    proyectoTi: d.proyectoTi,
    idEstado: d.estado.idEstado,
    idEtapaImplantacion: d.etapa === null ? null : d.etapa.id,
  }
}

function mensajeDe(error: unknown): string | null {
  if (error === null || error === undefined) return null
  return error instanceof Error ? error.message : String(error)
}
