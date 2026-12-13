import { useQuery } from "@tanstack/react-query"
import { CATALOGOS_GENERALES_QUERY, fetchImplantacion, fetchImplantaciones } from "@/api/client"
import type { ImplantacionCompletaDTO, SolNImplantacionDto } from "@/api/types"
import { esAmbienteProduccion, pasosDe, type PasoCadena } from "@/components/Sol-Implantacion-Form/types"

// 📊 PANEL/TABLERO -- ARCHIVO COMPLETO: los datos del panel de UNA solicitud.
//
// Igual que el wizard, el panel dejo de modelar una cadena de tres niveles: en el modelo
// real todo cuelga de un solo id_implantacion (IMPL_CHECKLIST, IMPL_PRUEBAS,
// IMPL_DOCUMENTO, IMPL_AVISO_VERSIONES, IMPL_VOBO). El pipeline que se dibuja es el mismo
// flujo del formulario, con el estado que devuelve el backend.

export type EstadoPaso = "completo" | "activo" | "pendiente"

export interface PasoPipeline {
  paso: PasoCadena
  numero: number
  titulo: string
  estadoPaso: EstadoPaso
  detalle: string
}

const TITULO_PASO: Partial<Record<PasoCadena, string>> = {
  registro: "Registro",
  checklist: "Checklist",
  pruebas: "Pruebas",
  documentacion: "Documentación",
  vobo: "Vo.Bo.",
}

export function usePanelImplantacion(solicitudId: number) {
  const catalogosQuery = useQuery(CATALOGOS_GENERALES_QUERY)
  const solicitudesQuery = useQuery({
    // Misma queryKey que el wizard y el tablero: entrar al panel no vuelve a pedir la lista.
    queryKey: ["solicitudes"],
    queryFn: fetchImplantaciones,
    staleTime: 10 * 1000,
  })
  const detalleQuery = useQuery({
    queryKey: ["solicitud", solicitudId] as const,
    queryFn: () => fetchImplantacion(solicitudId),
    staleTime: 10 * 1000,
    enabled: solicitudId > 0,
  })

  const lista = solicitudesQuery.data ?? []
  const actual: SolNImplantacionDto | null =
    lista.find((s) => s.idImplantacion === solicitudId) ?? null
  // 👀 ImplantacionCompletaDTO se ARMA aca: no hay un GET que traiga la solicitud con su
  // checklist, pruebas, documento, aviso y Vo.Bo. de una sola vez. fetchImplantacion
  // devuelve solo la solicitud, asi que los paneles entran vacios hasta que se enganchen
  // sus consultas (las de checklist y pruebas ya existen en client.ts).
  const detalle: ImplantacionCompletaDTO | undefined =
    detalleQuery.data === undefined
      ? undefined
      : {
          solicitud: detalleQuery.data,
          componentes: [],
          checklist: [],
          pruebas: [],
          documento: null,
          avisoVersiones: null,
          voBo: null,
        }
  const voBo = detalle?.voBo ?? null

  // El ambiente decide hasta donde llega el flujo, igual que en el formulario: solo
  // produccion lleva documentacion y Vo.Bo. Se resuelve por NOMBRE, no por id.
  //
  // El ambiente llega ANIDADO (CatAmbienteDto), no aplanado a texto: de ahi el .nombre.
  // Antes esta linea pasaba el objeto entero a esAmbienteProduccion(), que espera un
  // string -- comparaba contra "[object Object]" y daba false siempre, asi que el panel
  // nunca mostraba los pasos de produccion.
  const ambientes = catalogosQuery.data?.lstCatAmbiente ?? []
  const ambienteProduccion = ambientes.find((a) => esAmbienteProduccion(a.nombre)) ?? null
  const esProduccion = actual === null || esAmbienteProduccion(actual.ambiente.nombre)

  // 📌 PASOS DINAMICOS: el pipeline sale de la MISMA tabla de pasos que el wizard, sin el
  // paso de elegir (aca la solicitud ya esta elegida: es la de la URL).
  const pasos = pasosDe("actualizar", esProduccion).filter((p) => p !== "elegir-solicitud")

  function estaCompleto(paso: PasoCadena): boolean {
    switch (paso) {
      // Si el panel la esta mostrando, la solicitud existe: el registro esta hecho.
      case "registro":
        return actual !== null
      case "checklist":
        return voBo?.checklist === true
      case "pruebas":
        return voBo?.pruebas === true
      case "documentacion":
        return voBo?.documentacion === true
      case "vobo":
        return voBo !== null && voBo.checklist && voBo.pruebas && voBo.documentacion
      default:
        return false
    }
  }

  function detalleDe(paso: PasoCadena): string {
    switch (paso) {
      case "registro":
        return actual === null ? "Sin datos" : `#${actual.idImplantacion}`
      case "checklist":
        return `${detalle?.checklist.length ?? 0} fila${(detalle?.checklist.length ?? 0) === 1 ? "" : "s"}`
      case "pruebas":
        return `${detalle?.pruebas.length ?? 0} fila${(detalle?.pruebas.length ?? 0) === 1 ? "" : "s"}`
      case "documentacion":
        return detalle?.documento?.completo === true ? "Marcada" : "Sin marcar"
      case "vobo": {
        if (voBo === null) return "Sin Vo.Bo."
        const listos = [voBo.checklist, voBo.pruebas, voBo.documentacion].filter(Boolean).length
        return `${listos} de 3`
      }
      default:
        return ""
    }
  }

  const completos = pasos.map(estaCompleto)
  const indiceActivo = completos.indexOf(false)

  const pipeline: PasoPipeline[] = pasos.map((paso, i) => ({
    paso,
    numero: i + 1,
    titulo: TITULO_PASO[paso] ?? paso,
    estadoPaso: completos[i] ? "completo" : i === indiceActivo ? "activo" : "pendiente",
    detalle: detalleDe(paso),
  }))

  const hechos = completos.filter(Boolean).length
  const listos = voBo === null ? 0 : [voBo.checklist, voBo.pruebas, voBo.documentacion].filter(Boolean).length

  return {
    catalogosQuery,
    solicitudesQuery,
    ambientes,
    ambienteProduccion,
    esProduccion,

    actual,
    detalleActual: detalle,

    pipeline,
    pasoActivo: indiceActivo === -1 ? pipeline.length : indiceActivo + 1,
    totalPasos: pipeline.length,
    porcentaje: pipeline.length === 0 ? 0 : Math.round((hechos / pipeline.length) * 100),
    voBoActual: { listos, total: 3 },

    cargando: solicitudesQuery.isLoading || detalleQuery.isLoading,
    error: (solicitudesQuery.error ?? detalleQuery.error ?? null) as Error | null,
  }
}

export type PanelImplantacionApi = ReturnType<typeof usePanelImplantacion>
