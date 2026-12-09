import type { CorreoEnviado } from "@/api/notificaciones"
import type { SolNImplantacionDto } from "@/api/types"

// 🧪 DATOS FICTICIOS -- ARCHIVO COMPLETO: TODO lo de aca es inventado y esta hardcodeado a
// proposito.
//
// Sin backend, los dos bloques nuevos del panel (correos enviados y diff de versiones) no
// tendrian nada que mostrar nunca: no hay endpoint de notificaciones, y solicitudAnteriorId
// viene siempre null desde que se saco la cadena de etapas. Estos datos existen para poder
// VER los dos bloques funcionando.
//
// BORRAR ESTE ARCHIVO ENTERO el dia que existan los endpoints, y con el los dos imports
// que lo usan (HistorialCorreosEnvio y PanelImplantacionPage). No hay nada mas que limpiar.

// Correos de ejemplo para la solicitud que se esta viendo. Son una funcion y no una
// constante para que el id del padre coincida con la solicitud abierta.
export function correosDemo(solicitudId: number): CorreoEnviado[] {
  return [
    {
      id: `demo-${solicitudId}-1`,
      solicitudId,
      paso: "vobo",
      plantilla: "accion",
      fecha: "2026-11-28T16:42:00",
      para: "coordinacion.implantaciones@ejemplo.com",
      asunto: `[Implantación #${solicitudId}] Visto bueno (Vo.Bo.): se requiere su revisión`,
      cuerpo: "(correo de ejemplo)",
    },
    {
      id: `demo-${solicitudId}-2`,
      solicitudId,
      paso: "pruebas",
      plantilla: "detalle",
      fecha: "2026-11-27T11:05:00",
      para: "qa@ejemplo.com, desarrollo@ejemplo.com",
      asunto: `[Implantación #${solicitudId}] Pruebas — detalle`,
      cuerpo: "(correo de ejemplo)",
    },
    {
      id: `demo-${solicitudId}-3`,
      solicitudId,
      paso: "checklist",
      plantilla: "aviso",
      fecha: "2026-11-26T09:18:00",
      para: "desarrollo@ejemplo.com",
      asunto: `[Implantación #${solicitudId}] Checklist de actividades`,
      cuerpo: "(correo de ejemplo)",
    },
  ]
}

// La "version anterior" contra la que se compara cuando la solicitud no tiene ninguna de
// verdad. Se arma a partir de la ACTUAL y se le cambian unos campos, para que el diff
// muestre diferencias creibles en vez de un proyecto que no existe.
export function solicitudAnteriorDemo(actual: SolNImplantacionDto): SolNImplantacionDto {
  return {
    ...actual,
    idImplantacion: Math.max(actual.idImplantacion - 1, 0),
    version: "1.0.0",
    // El estado llega ANIDADO (CatEstadoDto), no aplanado a texto: para los datos de
    // demostracion se arma el objeto entero en vez de poner "Completada" a secas.
    estado: { idEstado: 0, estado: "Completada", categoria: "IMPLANTACION" },
    fechaImplantacionPlaneada: "2026-10-15",
    fechaImplantacionReal: "2026-10-17",
    descripcion: "Versión anterior del mismo proyecto.",
    solicitudAnteriorId: null,
  }
}
