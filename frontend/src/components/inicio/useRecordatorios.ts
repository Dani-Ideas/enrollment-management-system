import { useQuery } from "@tanstack/react-query"
import { fetchImplantaciones } from "@/api/client"
import type { SolNImplantacionDto } from "@/api/types"
import { aInputDatetime } from "@/components/Sol-Implantacion-Form/types"
import type { TonoCiclo } from "@/components/Sol-Implantacion-Panel/ciclo"

// ⏰ RECORDATORIOS DE FECHAS -- ARCHIVO COMPLETO: calcula el plazo de cada solicitud y los ordena por urgencia.

// ⚠️ Este archivo viene de la rama UiV2Fiction, donde estaba armado sobre la CADENA de
// etapas: agrupaba las solicitudes siguiendo `solicitudAnteriorId`, armaba cadenas de hasta
// 3 niveles (Primaria -> Secundaria -> Universidad) y el plazo era el del último eslabón.
// Esa cadena no existe más en el producto y CLAUDE.md prohíbe reintroducirla, así que al
// traerlo se reescribió: UN recordatorio por solicitud, y el plazo es su propia
// FECHA_IMPLANTACION_PLANTEADA. Ya no hay campo `niveles`.
//
// La otra diferencia que importa: las fechas llegan como "dd/MM/yyyy HH:mm:ss", no como
// ISO, así que `new Date(iso.slice(0, 10))` del original daba Invalid Date en todas.

export type EstadoPlazo = "vencido" | "esta-semana" | "proximo" | "completo" | "sin-fecha"

export interface Recordatorio {
  id: number
  proyecto: string
  version: string
  ambiente: string
  sistema: string
  solicitud: SolNImplantacionDto
  // Planeada = el compromiso. Real = cuándo se implantó de verdad; mientras esté vacía, la
  // solicitud sigue abierta y el plazo cuenta.
  planeada: string | null
  real: string | null
  diasParaPlazo: number | null
  estadoPlazo: EstadoPlazo
  tono: TonoCiclo
}

const DIA_MS = 24 * 60 * 60 * 1000

// Compara por DÍA, no por instante: una fecha de hoy a las 09:00 no está "vencida" a las
// 15:00. aInputDatetime() acepta tanto "dd/MM/yyyy HH:mm:ss" como ISO.
function diasHasta(delBackend: string | null): number | null {
  if (delBackend === null || delBackend === "") return null
  const normalizada = aInputDatetime(delBackend)
  if (normalizada === "") return null
  const destino = new Date(normalizada.slice(0, 10) + "T00:00:00")
  if (Number.isNaN(destino.getTime())) return null
  const hoy = new Date()
  const hoySinHora = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
  return Math.round((destino.getTime() - hoySinHora.getTime()) / DIA_MS)
}

const TONOS: Record<EstadoPlazo, TonoCiclo> = {
  vencido: "conflicto",
  "esta-semana": "revision",
  proximo: "borrador",
  completo: "aprobado",
  "sin-fecha": "borrador",
}

// Lo urgente primero: vencidas, después lo que cierra esta semana, después el resto, y
// las completas al final (ya no son un recordatorio).
const PESO: Record<EstadoPlazo, number> = {
  vencido: 0,
  "esta-semana": 1,
  proximo: 2,
  "sin-fecha": 3,
  completo: 4,
}

function plazoDe(solicitud: SolNImplantacionDto, dias: number | null): EstadoPlazo {
  if ((solicitud.fechaImplantacionReal ?? "") !== "") return "completo"
  if (dias === null) return "sin-fecha"
  if (dias < 0) return "vencido"
  if (dias <= 7) return "esta-semana"
  return "proximo"
}

export function useRecordatorios() {
  const solicitudesQuery = useQuery({
    // Misma queryKey y mismo queryFn que TableroImplantaciones: entrar al inicio no vuelve
    // a pedir la lista.
    queryKey: ["solicitudes"],
    queryFn: fetchImplantaciones,
    staleTime: 10 * 1000,
  })

  const lista: SolNImplantacionDto[] = solicitudesQuery.data ?? []

  const recordatorios: Recordatorio[] = lista.map((solicitud) => {
    const planeada = solicitud.fechaImplantacionPlaneada ?? null
    const dias = diasHasta(planeada)
    const estadoPlazo = plazoDe(solicitud, dias)
    return {
      id: solicitud.idImplantacion,
      proyecto: solicitud.proyecto,
      version: solicitud.version,
      ambiente: solicitud.ambiente.nombre,
      sistema: solicitud.sistema.nombre,
      solicitud,
      planeada,
      real: solicitud.fechaImplantacionReal ?? null,
      diasParaPlazo: dias,
      estadoPlazo,
      tono: TONOS[estadoPlazo],
    }
  })

  recordatorios.sort((a, b) => {
    if (PESO[a.estadoPlazo] !== PESO[b.estadoPlazo]) return PESO[a.estadoPlazo] - PESO[b.estadoPlazo]
    return (a.diasParaPlazo ?? 9999) - (b.diasParaPlazo ?? 9999)
  })

  const cuantos = (estado: EstadoPlazo) => recordatorios.filter((r) => r.estadoPlazo === estado).length

  return {
    solicitudesQuery,
    recordatorios,
    vencidos: cuantos("vencido"),
    estaSemana: cuantos("esta-semana"),
    proximos: cuantos("proximo"),
    completos: cuantos("completo"),
  }
}

export function textoPlazo(r: Recordatorio): string {
  if (r.estadoPlazo === "completo") return "Implantada"
  if (r.diasParaPlazo === null) return "Sin fecha planeada"
  if (r.diasParaPlazo < 0) return `Vencida hace ${Math.abs(r.diasParaPlazo)} día${Math.abs(r.diasParaPlazo) === 1 ? "" : "s"}`
  if (r.diasParaPlazo === 0) return "Se implanta hoy"
  if (r.diasParaPlazo === 1) return "Se implanta mañana"
  return `Se implanta en ${r.diasParaPlazo} días`
}
