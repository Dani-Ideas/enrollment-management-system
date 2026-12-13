import type { CorreoEnviado } from "@/api/notificaciones"

// 🧪 DATOS FICTICIOS -- ARCHIVO COMPLETO: TODO lo de aca es inventado y esta hardcodeado a
// proposito.
//
// Sin backend, el historial de correos del panel no tendria nada que mostrar nunca: no hay
// endpoint de notificaciones. Estos datos existen para poder VER el bloque funcionando.
//
// Aca vivia tambien solicitudAnteriorDemo(), que fabricaba una "version anterior" para el
// diff. Se fue con el campo solicitudAnteriorId: esa columna no existe en la base real, asi
// que no hay forma de saber cual es la solicitud anterior de otra.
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

