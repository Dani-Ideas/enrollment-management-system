import type { SolNImplantacionDto } from "@/api/types"
import { aInputDatetime } from "@/components/Sol-Implantacion-Form/types"
import { correoDe, type Perfil } from "@/components/perfil/perfiles"

// 📧 CORREOS (SIMULADOS) -- ARCHIVO COMPLETO: arma la propuesta de correos con datos reales. NO envia nada.

// CORREOS SIMULADOS. El backend no manda mails: no hay servicio de correo, ni plantillas,
// ni cola de salida. Esto arma la PROPUESTA de lo que se enviaría, con datos reales de la
// solicitud, para que el usuario la revise antes de que "salga". El botón de enviar no
// llega a ninguna red: deja el aviso y marca el correo como despachado en pantalla.
//
// Cuando exista el envío de verdad, lo único que cambia es quién recibe este objeto: el
// armado del asunto y del cuerpo ya está acá, en un solo lugar.
//
// ⚠️ Este archivo viene de la rama UiV2Fiction, donde hablaba la API de *inscripción* y la
// cadena de etapas (Primaria -> Secundaria -> Universidad). Al traerlo se reescribió
// contra SOL_N_IMPLANTACION:
//
//   - los destinatarios ya no son jefeCarrera/maestro/carrera (tres strings) sino los tres
//     responsables del catálogo MINIFORMRESP, que son objetos con nombreLargo;
//   - se fue `correosDeCadena()` y el correo de "siguiente nivel habilitado": la cadena de
//     etapas no existe más en el producto y CLAUDE.md prohíbe reintroducirla. En su lugar
//     está correosDeVoBo(), que sí tiene sentido acá (IMPL_VOBO e IMPL_AVISO_VERSIONES);
//   - las fechas llegan como "dd/MM/yyyy HH:mm:ss", NO como ISO, así que no se pueden
//     cortar con slice(0, 10) como hacía el original. Se normalizan con aInputDatetime().

export interface DestinatarioCorreo {
  nombre: string
  correo: string
  rol: string
}

export interface CorreoPropuesto {
  id: string
  motivo: string
  para: DestinatarioCorreo[]
  asunto: string
  cuerpo: string
}

function destinatariosDe(solicitud: SolNImplantacionDto): DestinatarioCorreo[] {
  // Los tres responsables del catálogo, sin repetir: en varias solicitudes la misma persona
  // ocupa dos roles, y mandarle el mismo correo dos veces queda mal en la propuesta.
  const crudos: DestinatarioCorreo[] = [
    {
      nombre: solicitud.responsableProyecto.nombreLargo,
      correo: correoDe(solicitud.responsableProyecto.nombreLargo),
      rol: "Responsable de proyecto",
    },
    {
      nombre: solicitud.responsableDesarrollo.nombreLargo,
      correo: correoDe(solicitud.responsableDesarrollo.nombreLargo),
      rol: "Responsable de desarrollo",
    },
    {
      nombre: solicitud.responsableImplantacion.nombreLargo,
      correo: correoDe(solicitud.responsableImplantacion.nombreLargo),
      rol: "Responsable de implantación",
    },
  ]
  const vistos = new Set<string>()
  return crudos.filter((d) => {
    if (vistos.has(d.correo)) return false
    vistos.add(d.correo)
    return true
  })
}

// Las fechas del backend son "dd/MM/yyyy HH:mm:ss". aInputDatetime() las lleva a
// "yyyy-MM-ddTHH:mm" (y deja pasar las ISO), y de ahí se arma el día en formato local.
function fecha(delBackend: string | null | undefined): string {
  if (delBackend === null || delBackend === undefined || delBackend === "") return "sin fecha"
  const normalizada = aInputDatetime(delBackend)
  if (normalizada === "") return "sin fecha"
  const [anio, mes, dia] = normalizada.slice(0, 10).split("-")
  if (anio === undefined || mes === undefined || dia === undefined) return "sin fecha"
  return `${dia}/${mes}/${anio}`
}

function firma(perfil: Perfil): string {
  return `\n—\n${perfil.nombre}\n${perfil.rol}\n${perfil.correo}`
}

// El correo del alta de una solicitud de implantación.
export function correosDeCreacion(solicitud: SolNImplantacionDto, perfil: Perfil): CorreoPropuesto[] {
  return [
    {
      id: "alta",
      motivo: "Al crearse la solicitud",
      para: destinatariosDe(solicitud),
      asunto: `Solicitud #${solicitud.idImplantacion} creada — ${solicitud.proyecto} (${solicitud.version})`,
      cuerpo:
        `Se registró la solicitud de implantación para ${solicitud.proyecto}, ` +
        `versión ${solicitud.version}, en el ambiente ${solicitud.ambiente.nombre}.\n\n` +
        `Sistema: ${solicitud.sistema.nombre}\n` +
        `Estado: ${solicitud.estado.estado}\n` +
        `Fecha de implantación planeada: ${fecha(solicitud.fechaImplantacionPlaneada)}\n\n` +
        `Queda pendiente cargar checklist, pruebas y documentación para el Vo.Bo.` +
        firma(perfil),
    },
  ]
}

// El correo del cierre: el Vo.Bo. quedó completo y la versión se puede anunciar. Reemplaza
// a los dos correos de cadena del original, que dependían de la progresión de etapas.
export function correosDeVoBo(solicitud: SolNImplantacionDto, perfil: Perfil): CorreoPropuesto[] {
  const para = destinatariosDe(solicitud)
  return [
    {
      id: "vobo",
      motivo: "Cuando el Vo.Bo. queda completo",
      para,
      asunto: `Vo.Bo. completo — ${solicitud.proyecto} (${solicitud.version})`,
      cuerpo:
        `Checklist, pruebas y documentación de ${solicitud.proyecto} quedaron las tres ` +
        `verificadas, así que el Vo.Bo. de la solicitud #${solicitud.idImplantacion} está completo.\n\n` +
        `Ambiente: ${solicitud.ambiente.nombre}\n` +
        `Sistema: ${solicitud.sistema.nombre}\n` +
        `Fecha de implantación planeada: ${fecha(solicitud.fechaImplantacionPlaneada)}\n` +
        `Fecha de implantación real: ${fecha(solicitud.fechaImplantacionReal)}\n\n` +
        `El detalle queda en el panel de la solicitud.` +
        firma(perfil),
    },
    {
      id: "aviso-version",
      motivo: "Aviso de versión a las áreas",
      para,
      asunto: `Aviso de versión ${solicitud.version} — ${solicitud.proyecto}`,
      cuerpo:
        `Se informa la implantación de la versión ${solicitud.version} de ${solicitud.proyecto} ` +
        `en el ambiente ${solicitud.ambiente.nombre}.\n\n` +
        `${solicitud.descripcion === null || solicitud.descripcion === "" ? "Sin descripción de cambios." : solicitud.descripcion}` +
        firma(perfil),
    },
  ]
}
