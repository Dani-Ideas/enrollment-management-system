import { enviarCorreoDePrueba, enviarNotificacionImplantacion } from "./client"
import type {
  CorreoPruebaDto,
  CorreoPruebaRequestDto, NotificacionImplantacionDto, NotificacionImplantacionRequestDto } from "./types"

// 📧 CORREOS DE AVISO -- ARCHIVO COMPLETO: el envío de correo, ahora de verdad.
//
// Esto ya NO es una simulación. enviarCorreo() hace POST /api/v2/correos/implantacion y el
// backend manda el correo por SMTP (back/.../comun/correo/TransmisionServiceImpl).
//
// Una sola cosa sigue sin backend: el HISTORIAL. No hay GET de notificaciones, así que
// historialCorreos() devuelve lo que se mandó en ESTA pestaña y nada más (ver abajo).
//
// QUIÉN DECIDE QUÉ
// ===============
//
// El front manda los datos y el borrador; el servidor decide dos cosas, y no se discuten:
//
//   - LOS DESTINATARIOS. Salen de MINIFORMRESP.CORREO (los tres responsables de la
//     solicitud) más la lista autorizada del servidor. El campo "para" es un pedido: el
//     backend acepta de ahí sólo las direcciones ya autorizadas y descarta el resto. Por
//     eso la respuesta trae `destinatarios`: es a quién le llegó DE VERDAD, y es lo que la
//     pantalla tiene que mostrar.
//   - SI HAY SMTP. Si el servidor no tiene recurso de correo configurado, responde 200 con
//     simulado=true y deja el mensaje completo en su log. No es un error, pero tampoco se
//     disimula: el que manda tiene que saber que no salió a la red.

// Lo que el usuario ve y puede editar antes de mandar. El asunto y el cuerpo llegan
// autorrellenados por la plantilla elegida; "para" lo escribe él.
export interface CorreoBorrador {
  para: string
  asunto: string
  cuerpo: string
}

// El borrador más las dos etiquetas con las que el backend clasifica el aviso.
//
// "paso" y "plantilla" van como string A PROPOSITO: esta capa no conoce los pasos del
// wizard ni el catálogo de plantillas (viven en components/Sol-Implantacion-Form), y un
// import de ida y vuelta entre api/ y components/ es justo lo que no queremos.
export interface CorreoPayload extends CorreoBorrador {
  paso: string
  plantilla: string
  solicitudId: number | null
}

// Un correo ya mandado, tal como lo devolvería el backend al listarlos.
export interface CorreoEnviado extends CorreoPayload {
  id: string
  // ISO. Hoy la pone el navegador; con backend la pondría el servidor.
  fecha: string
  // Lo que informó el servidor del envío. Opcionales porque los correos de ejemplo de
  // datosFicticios.ts no los tienen.
  destinatarios?: string[]
  simulado?: boolean
}

// 🗃️ EL "HISTORIAL": una lista EN MEMORIA, y nada más. Se vacía al recargar la página,
// porque no hay dónde guardarla -- a propósito: un localStorage daría la impresión de que
// los correos quedaron registrados en algún lado, y no es así. El envío sí es real; lo que
// no existe es el registro.
const ENVIADOS: CorreoEnviado[] = []

// El pedido completo: el payload del wizard más el contexto que el servidor necesita para
// armar el correo cuando el borrador viene vacío. Es el espejo exacto del DTO del backend.
export type CorreoRequest = NotificacionImplantacionRequestDto

export type CorreoResultado = NotificacionImplantacionDto

// 🖨️ EL ENVÍO, EN LA CONSOLA DEL NAVEGADOR.
//
// El servidor ya deja todo en su log (server.log de GlassFish), pero ese log no lo tenés a
// mano mientras probás en el navegador. Esto imprime lo mismo del lado del cliente: qué se
// pidió, a quién llegó y en qué estado quedó. Es la única traza del front, así que va
// siempre, no sólo cuando falla.
//
// groupCollapsed y no log suelto: el pedido completo es largo y no tiene por qué ocupar
// media consola; se abre el triángulo cuando interesa.
function registrarEnConsola(request: CorreoRequest, resultado: CorreoResultado): void {
  const estado = estadoDe(resultado)
  console.groupCollapsed(`📧 [correo] ${estado} · ${resultado.asunto}`)
  console.log("estado:", estado)
  console.log("destinatarios:", resultado.destinatarios)
  console.log("mensaje del servidor:", resultado.mensaje)
  console.log("respuesta:", resultado)
  console.log("pedido:", request)
  console.groupEnd()
}

// Los cuatro estados posibles, con el mismo nombre que usa la pantalla.
export function estadoDe(resultado: CorreoResultado): string {
  if (resultado.fallo) return "RECHAZADO POR EL SERVIDOR DE CORREO"
  if (resultado.simulado) return "SIMULADO (no salió a la red)"
  if (resultado.destinatarios.length === 0) return "SIN DESTINATARIOS"
  return "ENVIADO"
}

export async function enviarCorreo(
  request: CorreoRequest,
): Promise<{ enviado: CorreoEnviado; resultado: CorreoResultado }> {
  let resultado: CorreoResultado
  try {
    resultado = await enviarNotificacionImplantacion(request)
  } catch (error) {
    // Un 400 o un error de red: no hay respuesta que mostrar, pero la traza igual va.
    console.error("📧 [correo] la petición falló", { pedido: request, error })
    throw error
  }
  registrarEnConsola(request, resultado)

  const enviado: CorreoEnviado = {
    para: resultado.destinatarios.join(", "),
    asunto: resultado.asunto,
    cuerpo: request.cuerpo,
    paso: request.paso,
    plantilla: request.plantilla,
    solicitudId: request.solicitudId,
    id: `local-${ENVIADOS.length + 1}`,
    fecha: new Date().toISOString(),
    destinatarios: resultado.destinatarios,
    simulado: resultado.simulado,
  }
  ENVIADOS.unshift(enviado)
  return { enviado, resultado }
}

// Los correos mandados para una solicitud, del más nuevo al más viejo.
export async function historialCorreos(solicitudId: number | null): Promise<CorreoEnviado[]> {
  // TODO(backend): GET /api/v2/correos/implantacion/{id}. No existe: el backend manda los
  // correos pero no los guarda en ninguna tabla. Mientras tanto, lo que se mandó en esta
  // misma pestaña.
  if (solicitudId === null) return []
  return ENVIADOS.filter((c) => c.solicitudId === solicitudId)
}

// =============================================================================
// ⭐ LA VERSION MINIMA: el correo automatizado de prueba
// =============================================================================
//
// El front NO arma nada: manda la señal y, como mucho, un par de datos para reconocer de
// donde salio. El asunto ("⭐ Mensaje automatizado") y el cuerpo los pone el backend, y el
// correo se autoenvia al propio remitente.
//
// Para que sirve: si el aviso de implantacion no llega, esto parte el problema en dos. Si
// ESTE llega, el canal funciona y hay que mirar la pantalla, el texto o los destinatarios.
// Si tampoco llega, no hace falta revisar nada de eso: es el remitente o el SMTP. El
// detalle completo del camino queda en el log de GlassFish con el prefijo [CORREO].
export async function enviarPruebaDeCorreo(
  datos: CorreoPruebaRequestDto = {},
): Promise<CorreoPruebaDto> {
  console.groupCollapsed("⭐ [correo-prueba] enviando…")
  console.log("datos del front:", datos)
  try {
    const resultado = await enviarCorreoDePrueba(datos)
    console.log("estado:", estadoDePrueba(resultado))
    console.log("destinatarios:", resultado.destinatarios)
    console.log("mensaje del servidor:", resultado.mensaje)
    console.log("respuesta:", resultado)
    console.groupEnd()
    return resultado
  } catch (error) {
    console.error("⭐ [correo-prueba] la petición falló", error)
    console.groupEnd()
    throw error
  }
}

// Mismas cuatro salidas que estadoDe(), sobre la respuesta de la prueba.
export function estadoDePrueba(resultado: CorreoPruebaDto): string {
  if (resultado.fallo) return "RECHAZADO POR EL SERVIDOR DE CORREO"
  if (resultado.simulado) return "SIMULADO (no salió a la red)"
  if (resultado.destinatarios.length === 0) return "SIN DESTINATARIOS"
  return "ENVIADO"
}
