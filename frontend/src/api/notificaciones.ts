// 📧 CORREOS DE AVISO -- ARCHIVO COMPLETO: el (futuro) servicio de notificaciones.
//
// El backend TODAVIA NO tiene este endpoint. Lo que hay aca es la FORMA que va a tener la
// llamada cuando exista, para que enchufarla sea tocar UN archivo y no las tres pantallas
// que mandan correos -- el mismo motivo por el que todas las llamadas reales viven
// centralizadas en api/client.ts.
//
// Hoy enviarCorreo() solo escribe en la consola del navegador y resuelve. No hay red de
// por medio y nadie recibe nada.

// Lo que el usuario ve y puede editar antes de mandar. El asunto y el cuerpo llegan
// autorrellenados por la plantilla elegida; "para" lo escribe el.
export interface CorreoBorrador {
  para: string
  asunto: string
  cuerpo: string
}

// Lo que viajaria al backend: el borrador mas el contexto que el servidor necesitaria para
// registrar el aviso contra la solicitud.
//
// "paso" y "plantilla" van como string A PROPOSITO: esta capa no conoce los pasos del
// wizard ni el catalogo de plantillas (viven en components/Sol-Implantacion-Form), y un
// import de ida y vuelta entre api/ y components/ es justo lo que no queremos. Para el
// backend son dos etiquetas con las que clasificar el aviso.
export interface CorreoPayload extends CorreoBorrador {
  paso: string
  plantilla: string
  solicitudId: number | null
}

// Retardo fingido para que el estado "Enviando…" se vea, igual que se veria con una
// llamada real. Cuando exista el endpoint, se va junto con el console.log.
const LATENCIA_FINGIDA_MS = 300

// Un correo ya mandado, tal como lo devolveria el backend al listarlos.
export interface CorreoEnviado extends CorreoPayload {
  id: string
  // ISO. Hoy la pone el navegador; con backend la pondria el servidor.
  fecha: string
}

// 🗃️ EL "HISTORIAL": una lista EN MEMORIA, y nada mas. Se vacia al recargar la pagina,
// porque no hay donde guardarla -- a proposito: un localStorage daria la impresion de que
// los correos quedaron registrados en algun lado, y no es asi.
const ENVIADOS: CorreoEnviado[] = []

export async function enviarCorreo(payload: CorreoPayload): Promise<CorreoEnviado> {
  // TODO(backend): cuando el endpoint exista, esto se muda a api/client.ts como una
  // constante de path mas (NOTIFICACIONES = "/notificaciones") y una llamada por el helper
  // request(), que ya trae el manejo de ProblemDetails:
  //
  //     return await request<CorreoEnviado>("post", NOTIFICACIONES, payload)
  //
  // y este archivo se queda solo con los tipos.
  console.log("[correo simulado] POST /api/notificaciones", payload)
  await new Promise((listo) => setTimeout(listo, LATENCIA_FINGIDA_MS))

  const enviado: CorreoEnviado = {
    ...payload,
    id: `local-${ENVIADOS.length + 1}`,
    fecha: new Date().toISOString(),
  }
  ENVIADOS.unshift(enviado)
  return enviado
}

// Los correos mandados para una solicitud, del mas nuevo al mas viejo.
export async function historialCorreos(solicitudId: number | null): Promise<CorreoEnviado[]> {
  // TODO(backend): GET /api/solicitudes/{id}/notificaciones. Mientras tanto, lo que se
  // mando en esta misma pestaña.
  await new Promise((listo) => setTimeout(listo, LATENCIA_FINGIDA_MS))
  if (solicitudId === null) return []
  return ENVIADOS.filter((c) => c.solicitudId === solicitudId)
}
