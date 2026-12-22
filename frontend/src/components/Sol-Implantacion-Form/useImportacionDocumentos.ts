import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  CATALOGOS_GENERALES_QUERY,
  archivoABase64,
  confirmarImportacionDocumentos,
  fetchDocumentosImportados,
  previsualizarImportacionDocumentos,
} from '@/api/client'
import type {
  CatEstadoDto,
  FilaLeidaImportacionDto,
  FilaRechazadaImportacionDto,
  SolRImplantacionDocumentoRequestDto,
} from '@/api/types'

/**
 * 🐯 📥 LA IMPORTACIÓN DE DOCUMENTOS DESDE WORD, EN TRES ESTADOS.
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

/**
 * Una fila en revisión: lo que vino del Word, ya editable por el usuario.
 *
 * ⚠️ AHORA LO QUE SE GUARDA ES EL ESTADO. SOL_R_IMPLANTACION_DOCUMENTO sumó ID_ESTADO, así
 *    que `estado` ya no es texto crudo: viene resuelto contra MINIFORMEST y su id es lo que
 *    se manda al confirmar.
 *
 *    `completo` se sigue mostrando y se sigue mandando, pero el back ya NO lo persiste.
 *    `etapa` y `solucionTi` siguen siendo texto crudo del Word: no tienen columna, se muestran
 *    para que el usuario compare contra su documento, y se descartan al confirmar.
 */
export interface FilaEnRevision {
  idDocumento: number
  documento: string
  completo: boolean
  idEstado: number | null
  estado: string
  etapa: string
  solucionTi: string
}

export function useImportacionDocumentos(idImplantacion: number | null) {
  const queryClient = useQueryClient()

  // Misma clave que el resto de la app, asi que esto sale del cache y no pide nada:
  // CATALOGOS_GENERALES_QUERY tiene staleTime 'static' y RootLayout lo prefetchea.
  const catalogosQuery = useQuery(CATALOGOS_GENERALES_QUERY)
  const estadosCatalogo = catalogosQuery.data?.lstCatEstado ?? []

  const [estado, setEstado] = useState<EstadoImportacion>('vacio')
  const [filas, setFilas] = useState<FilaEnRevision[]>([])
  const [rechazadas, setRechazadas] = useState<FilaRechazadaImportacionDto[]>([])
  const [nombreArchivo, setNombreArchivo] = useState<string | null>(null)

  // 📝 Acá se leía CAT_DOCUMENTO del bundle de catálogos (`lstCatDocumento`) para poblar los
  //    <select> de Estado y Etapa. Ya no hay <select>: esas dos columnas no se guardan, así
  //    que la pantalla muestra el texto del Word y listo. El bundle sigue trayendo
  //    lstCatDocumento para quien lo necesite.
  //
  // 📝 La plantilla .docx no se maneja acá ni en ningún hook: es un archivo estático en
  //    frontend/public/ y se baja con un <a download> desde CampoDocumentacion. Este hook se
  //    ocupa del Word YA LLENO que sube el usuario, que es otra cosa.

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
      setFilas(datos.filas.map((f) => aFilaEnRevision(f, estadosCatalogo)))
      setRechazadas(datos.rechazadas)
      setNombreArchivo(archivo.name)
      // Aunque no haya entrado ninguna fila válida se pasa a 'verificando': el usuario tiene
      // que poder leer por qué se rechazaron.
      setEstado('verificando')
    },
  })

  // --- PASO 2: guardar lo que el usuario verificó. ---
  const confirmarMutation = useMutation({
    mutationFn: (listas: SolRImplantacionDocumentoRequestDto[]) =>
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

  // ⭐ YA NO HAY FILAS "INCOMPLETAS". Antes una fila sin estado no se podía guardar porque
  //    ID_MINIFORMEST era NOT NULL; esa columna no existe. Lo único que se guarda es
  //    `completo`, que es un booleano con default, así que toda fila que resolvió su
  //    documento es guardable.
  const sePuedeConfirmar =
    estado === 'verificando' && filas.length > 0 && !confirmarMutation.isPending

  function confirmar() {
    if (idImplantacion === null) return
    // `idEstado` es lo que el back guarda. `completo` viaja igual porque el contrato lo
    // declara y el front lo muestra, aunque del otro lado ya no se persista.
    confirmarMutation.mutate(
      filas.map((f) => ({
        idImplantacion,
        idDocumento: f.idDocumento,
        completo: f.completo,
        idEstado: f.idEstado,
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

  return {
    estado,
    filas,
    rechazadas,
    nombreArchivo,
    sePuedeConfirmar,
    importadas: importadasQuery.data ?? [],
    leyendo: previsualizarMutation.isPending,
    guardando: confirmarMutation.isPending,
    error: mensajeDe(previsualizarMutation.error) ?? mensajeDe(confirmarMutation.error),
    previsualizar: (archivo: File) => previsualizarMutation.mutate(archivo),
    cambiarFila,
    confirmar,
    descartar,
  }
}

/**
 * Normaliza igual que el back normaliza los nombres de documento: sin acentos, sin espacios
 * de sobra y en mayusculas. El texto del Word viene tipeado a mano, asi que "En Progreso  " y
 * "en progreso" tienen que caer en la misma fila del catalogo.
 */
function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toUpperCase()
}

function aFilaEnRevision(
  d: FilaLeidaImportacionDto,
  estados: CatEstadoDto[],
): FilaEnRevision {
  const buscado = normalizar(d.estado)
  const encontrado =
    buscado === ''
      ? undefined
      : estados.find((e) => normalizar(e.estado) === buscado)

  return {
    idDocumento: d.documento.idDocumento,
    documento: d.documento.documento,
    completo: d.completo,
    idEstado: encontrado?.idEstado ?? null,
    estado: d.estado,
    etapa: d.etapa,
    solucionTi: d.solucionTi,
  }
}

function mensajeDe(error: unknown): string | null {
  if (error === null || error === undefined) return null
  return error instanceof Error ? error.message : String(error)
}
