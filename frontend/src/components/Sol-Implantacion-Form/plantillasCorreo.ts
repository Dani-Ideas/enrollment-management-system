import type { SolNImplantacionVOBODto } from "@/api/types"
import type { CorreoBorrador, CorreoRequest } from "@/api/notificaciones"
import type {
  AvisoVersionEditable,
  ChecklistItemEditable,
  ComponenteEditable,
  DocumentoEditable,
  PasoCadena,
  PruebaItemEditable,
} from "./types"

// 📧 CORREOS DE AVISO -- ARCHIVO COMPLETO: los DOS mapeos y las TRES plantillas.
//
// La idea de fondo: una plantilla NUNCA sabe en que paso esta. Si lo supiera, mover el
// correo de paso obligaria a reescribirla. Por eso hay dos mapeos separados y las
// plantillas solo combinan sus resultados:
//
//   1. mapeo de la SOLICITUD  -> contextoSolicitud: quien es, que proyecto, que ambiente.
//      Es el mismo en todos los correos, los mande el paso que los mande.
//   2. mapeo del PASO         -> contextoDelPaso(): como se llama ese paso, que pasó en el
//      y que quedó pendiente. UN case por paso, y cubre los SIETE de PasoCadena.
//
//   3. las PLANTILLAS         -> plantillaCorreo(): tono y forma del mensaje. Leen
//      ContextoPaso de forma generica (titulo/resumen/detalles/pendientes) y nunca
//      preguntan "¿sos el de checklist?".
//
// Consecuencia practica: para mover el correo a otro paso alcanza con tocar
// PASOS_CON_CORREO; para que un paso nuevo tenga buen texto, se agrega su case en
// contextoDelPaso(). Las tres plantillas quedan intactas en los dos casos.

// 📌 PASOS DINAMICOS + 📧 CORREOS: en que pasos se ofrece preparar un correo. ESTA lista es
// lo unico que hay que tocar para mover el correo de paso.
export const PASOS_CON_CORREO: PasoCadena[] = ["checklist", "pruebas", "vobo"]

// =============================================================================
// 1. Mapeo de la SOLICITUD -- el contexto basico, igual para todos los correos
// =============================================================================

export interface ContextoSolicitud {
  // null mientras la solicitud no existe todavia (alta sin confirmar).
  solicitudId: number | null
  proyecto: string
  version: string
  sistema: string
  ambiente: string
  estado: string
  descripcion: string
  fechaPlanteada: string
  fechaReal: string
  responsableProyecto: string
  responsableDesarrollo: string
  responsableImplantacion: string
}

export function referenciaSolicitud(s: ContextoSolicitud): string {
  return s.solicitudId === null ? "(sin número todavía)" : `#${s.solicitudId}`
}

function tituloProyecto(s: ContextoSolicitud): string {
  return `${s.proyecto} ${s.version}`.trim()
}

// Las lineas de identificacion de la solicitud. Texto plano, sin HTML: el dia que haya
// servicio de correo, que el servicio decida como se ve.
function bloqueSolicitud(s: ContextoSolicitud): string[] {
  const lineas = [
    `Solicitud de implantación: ${referenciaSolicitud(s)}`,
    `Proyecto: ${tituloProyecto(s)}`,
    `Sistema: ${s.sistema}`,
    `Ambiente: ${s.ambiente}`,
  ]
  if (s.estado !== "") lineas.push(`Estado: ${s.estado}`)
  if (s.fechaPlanteada !== "") lineas.push(`Fecha planteada: ${s.fechaPlanteada}`)
  if (s.fechaReal !== "") lineas.push(`Fecha real: ${s.fechaReal}`)
  return lineas
}

function bloqueResponsables(s: ContextoSolicitud): string[] {
  return [
    `Responsable de proyecto: ${s.responsableProyecto}`,
    `Responsable de desarrollo: ${s.responsableDesarrollo}`,
    `Responsable de implantación: ${s.responsableImplantacion}`,
  ]
}

// =============================================================================
// 2. Mapeo del PASO -- que es ese paso y que hay cargado en el
// =============================================================================

// Lo que las plantillas ven del paso. Nada de esto nombra un paso concreto: es la forma
// generica que las tres saben leer.
export interface ContextoPaso {
  paso: PasoCadena
  // Como se llama el paso DENTRO del correo (no es la etiqueta del stepper).
  titulo: string
  // Una sola linea: que fue lo que pasó en este paso.
  resumen: string
  // El detalle completo, un renglon por cosa. Puede venir vacio.
  detalles: string[]
  // Lo que falta. Si hay algo aca, la plantilla "accion" lo pide explicitamente.
  pendientes: string[]
}

// Todo lo que los pasos pueden necesitar contar. Las funciones nombreX resuelven ids de
// catalogo a texto: el correo tiene que decir "Producción", no "4".
export interface DatosPasos {
  componentes: ComponenteEditable[]
  checklist: ChecklistItemEditable[]
  pruebas: PruebaItemEditable[]
  documento: DocumentoEditable
  aviso: AvisoVersionEditable
  voBo: SolNImplantacionVOBODto | null
  // Solo las pruebas necesitan estos buscadores: ahi los catalogos viajan como id
  // plano. En el checklist la fila ya trae el objeto entero, asi que el nombre se lee
  // directo y no hay nada que resolver.
  nombreEstado: (id: number | null) => string
  nombreTipoPrueba: (id: number | null) => string
}

function oSinDato(texto: string, sinDato = "sin definir"): string {
  return texto.trim() === "" ? sinDato : texto.trim()
}

function plural(n: number, singular: string, plural_: string): string {
  return `${n} ${n === 1 ? singular : plural_}`
}

// UN case por paso: TODOS los de PasoCadena. Agregar un paso al flujo y olvidarse de este
// switch es un error de compilacion, no un correo vacio en produccion -- que es justo lo
// que pasaba con "implantacion" y "aviso-versiones", declarados en el tipo y sin case.
// 🚦 Como se nombra una firma del Vo.Bo. dentro de un correo. Lo comparten el paso de
// checklist, el de pruebas y el del propio Vo.Bo., para que los tres digan lo mismo.
function marcaVoBo(firmado: boolean): string {
  return firmado ? "dado" : "pendiente"
}

export function contextoDelPaso(paso: PasoCadena, d: DatosPasos): ContextoPaso {
  switch (paso) {
    case "elegir-solicitud":
      return {
        paso,
        titulo: "Selección de la solicitud",
        resumen: "Se abrió la solicitud para trabajar sobre ella.",
        detalles: [],
        pendientes: [],
      }

    case "registro": {
      const detalles = d.componentes
        .filter((c) => c.componente.trim() !== "")
        .map(
          (c) =>
            `  - ${c.componente} ${c.version}`.trimEnd() +
            (c.ubicacion.trim() === "" ? "" : ` — ${c.ubicacion}`),
        )
      return {
        paso,
        titulo: "Registro de la solicitud",
        resumen: `Se registraron los datos de la solicitud y ${plural(detalles.length, "componente", "componentes")}.`,
        detalles: detalles.length === 0 ? [] : ["Componentes:", ...detalles],
        pendientes: detalles.length === 0 ? ["Cargar al menos un componente."] : [],
      }
    }

    case "confirmar-creacion":
      return {
        paso,
        titulo: "Alta de la solicitud",
        resumen: "La solicitud quedó dada de alta.",
        detalles: [],
        pendientes: [],
      }

    case "implantacion":
      return {
        paso,
        titulo: "Implantación",
        resumen: "Se registró la implantación de la solicitud.",
        detalles: [],
        pendientes: [],
      }

    case "aviso-versiones":
      return {
        paso,
        titulo: "Aviso de versiones",
        resumen: oSinDato(d.aviso.reporte, "Sin reporte cargado."),
        detalles: [],
        pendientes:
          d.aviso.reporte.trim() === ""
            ? ["Cargar el reporte del aviso de versiones."]
            : [],
      }

    case "checklist": {
      // ⭐ AGRUPADO POR ETAPA. Una fila de checklist pertenece a UNA sola etapa, nunca a
      // dos a la vez, asi que la etapa es lo que de verdad ordena este correo. Sin ella el
      // aviso del checklist y el del Vo.Bo. decian casi lo mismo con otro titulo.
      const porEtapa = new Map<string, string[]>()
      for (const i of d.checklist) {
        const etapa = oSinDato(i.idEtapaImplantacion?.nombre ?? "", "sin etapa")
        const estado = oSinDato(i.idEstado?.estado ?? "", "sin estado")
        const responsable = oSinDato(
          i.idResponsable?.nombreLargo ?? "",
          "sin responsable",
        )
        const seccion = oSinDato(i.seccion, "sin sección")
        const linea = `  - [${estado}] ${seccion} · ${oSinDato(i.actividad, "sin actividad")} (${responsable})`
        const previas = porEtapa.get(etapa)
        if (previas === undefined) {
          porEtapa.set(etapa, [linea])
        } else {
          previas.push(linea)
        }
      }
      const detalles: string[] = []
      for (const [etapa, lineas] of porEtapa) {
        detalles.push(`Etapa ${etapa}:`, ...lineas)
      }
      const pendientes = d.checklist
        .filter(
          (i) =>
            i.idEstado === null ||
            i.idResponsable === null ||
            i.idEtapaImplantacion === null,
        )
        .map((i) => `  - ${oSinDato(i.actividad, "actividad sin nombre")}: falta etapa, estado o responsable.`)
      return {
        paso,
        titulo: "Checklist de actividades",
        // 🚦 El correo dice en que estado esta el panel del que sale: sin esto, el aviso
        // se mandaba igual con el Vo.Bo. dado que sin darlo, y el que lo recibia no tenia
        // forma de saber cual de las dos cosas estaba leyendo.
        resumen:
          `Se registraron ${plural(d.checklist.length, "actividad", "actividades")} en el checklist, ` +
          `repartidas en ${plural(porEtapa.size, "etapa", "etapas")}. ` +
          `Vo.Bo. del checklist: ${marcaVoBo(d.voBo?.checklist === true)}.`,
        detalles,
        pendientes,
      }
    }

    case "pruebas": {
      const detalles = d.pruebas.map((p) => {
        const tipo = oSinDato(d.nombreTipoPrueba(p.idTipoPrueba), "sin tipo")
        const estado = oSinDato(d.nombreEstado(p.idEstado), "sin estado")
        const resultado = oSinDato(p.resultado, "sin resultado")
        return `  - [${tipo}] ${oSinDato(p.alcance, "sin alcance")} → ${resultado} (${estado})`
      })
      const pendientes = d.pruebas
        .filter((p) => p.resultado.trim() === "")
        .map((p) => `  - ${oSinDato(p.alcance, "prueba sin alcance")}: falta el resultado.`)
      return {
        paso,
        titulo: "Pruebas",
        resumen:
          `Se registraron ${plural(d.pruebas.length, "prueba", "pruebas")}. ` +
          `Vo.Bo. de pruebas: ${marcaVoBo(d.voBo?.pruebas === true)}.`,
        detalles: detalles.length === 0 ? [] : ["Pruebas:", ...detalles],
        pendientes,
      }
    }

    case "documentacion": {
      const detalles = [`  - Documentación: ${d.documento.completo ? "completa" : "incompleta"}`]
      if (d.documento.comentario.trim() !== "") {
        detalles.push(`  - Comentario: ${d.documento.comentario.trim()}`)
      }
      if (d.aviso.reporte.trim() !== "") {
        detalles.push(`  - Aviso de versiones: ${d.aviso.reporte.trim()}`)
      }
      return {
        paso,
        titulo: "Documentación y aviso de versiones",
        resumen: d.documento.completo
          ? "La documentación quedó completa."
          : "La documentación todavía no está completa.",
        detalles,
        pendientes: d.documento.completo ? [] : ["  - Cerrar la documentación."],
      }
    }

    case "vobo": {
      const v = d.voBo
      const completo = v !== null && v.checklist && v.pruebas && v.documentacion
      const pendientes: string[] = []
      if (v?.checklist !== true) pendientes.push("  - Checklist.")
      if (v?.pruebas !== true) pendientes.push("  - Pruebas.")
      if (v?.documentacion !== true) pendientes.push("  - Documentación.")
      return {
        paso,
        titulo: "Visto bueno (Vo.Bo.)",
        resumen: completo
          ? "El Vo.Bo. quedó completo: la implantación puede programarse."
          : "El Vo.Bo. todavía tiene puntos pendientes.",
        detalles: [
          "Estado del Vo.Bo.:",
          `  - Checklist: ${marcaVoBo(v?.checklist === true)}`,
          `  - Pruebas: ${marcaVoBo(v?.pruebas === true)}`,
          `  - Documentación: ${marcaVoBo(v?.documentacion === true)}`,
        ],
        pendientes,
      }
    }
  }
}

// =============================================================================
// 3. Las TRES plantillas -- tono y forma, sin saber de que paso vienen
// =============================================================================

export type PlantillaId = "aviso" | "detalle" | "accion"

export const PLANTILLAS: { id: PlantillaId; nombre: string; descripcion: string }[] = [
  { id: "aviso", nombre: "Aviso breve", descripcion: "Dos líneas: qué pasó y en qué solicitud." },
  { id: "detalle", nombre: "Informe detallado", descripcion: "Todo lo cargado en el paso, renglón por renglón." },
  { id: "accion", nombre: "Pedido de revisión", descripcion: "Pide respuesta y enumera lo que falta." },
]

export const PLANTILLA_POR_DEFECTO: PlantillaId = "aviso"

// Junta renglones y colapsa los saltos de linea de más que dejan los bloques vacios, para
// que un paso sin detalles no mande un correo lleno de huecos.
function texto(lineas: (string | null)[]): string {
  return lineas
    .filter((l): l is string => l !== null)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function bloque(lineas: string[]): string | null {
  return lineas.length === 0 ? null : lineas.join("\n")
}

export function plantillaCorreo(
  plantilla: PlantillaId,
  s: ContextoSolicitud,
  p: ContextoPaso,
): CorreoBorrador {
  const ref = referenciaSolicitud(s)
  const proyecto = tituloProyecto(s)

  switch (plantilla) {
    case "aviso":
      return {
        para: "",
        asunto: `[Implantación ${ref}] ${p.titulo} · ${proyecto}`,
        cuerpo: texto([
          "Buen día:",
          "",
          p.resumen,
          "",
          bloque(bloqueSolicitud(s)),
          "",
          "Quedamos atentos a cualquier observación.",
        ]),
      }

    case "detalle":
      return {
        para: "",
        asunto: `[Implantación ${ref}] ${p.titulo} — detalle · ${proyecto}`,
        cuerpo: texto([
          "Buen día:",
          "",
          p.resumen,
          "",
          bloque(bloqueSolicitud(s)),
          "",
          bloque(p.detalles),
          "",
          bloque(bloqueResponsables(s)),
          "",
          "Cualquier corrección sobre lo anterior, nos avisan.",
        ]),
      }

    case "accion": {
      const hayPendientes = p.pendientes.length > 0
      return {
        para: "",
        asunto: `[Implantación ${ref}] ${p.titulo}: se requiere su revisión · ${proyecto}`,
        cuerpo: texto([
          "Buen día:",
          "",
          `${p.resumen} Les pedimos su revisión para poder continuar.`,
          "",
          bloque(bloqueSolicitud(s)),
          "",
          hayPendientes ? bloque(["Puntos pendientes:", ...p.pendientes]) : "No quedan puntos pendientes de nuestro lado.",
          "",
          bloque(bloqueResponsables(s)),
          "",
          "Quedamos a la espera de su respuesta.",
        ]),
      }
    }
  }
}

// =============================================================================
// 📧 EL PEDIDO QUE VIAJA AL BACKEND
// =============================================================================
//
// Vive aca y no en la pantalla porque lo arman DOS: el panel de correo (lo que el usuario
// edito) y el envio automatico al guardar la verificacion (la plantilla tal cual). Que
// cada uno lo armara por su lado era garantia de que un dia dejaran de coincidir.
//
// Es el espejo exacto de NotificacionImplantacionRequestDto. El backend puede rearmar el
// correo el solo con todo esto: si asunto y cuerpo llegan vacios, los genera con la MISMA
// plantilla (TemplateImplantacion).
export function pedidoDeCorreo(
  s: ContextoSolicitud,
  p: ContextoPaso,
  plantilla: PlantillaId,
  borrador: CorreoBorrador,
): CorreoRequest {
  return {
    solicitudId: s.solicitudId,
    proyecto: s.proyecto,
    version: s.version,
    sistema: s.sistema,
    ambiente: s.ambiente,
    estado: s.estado,
    descripcion: s.descripcion,
    fechaPlanteada: s.fechaPlanteada,
    fechaReal: s.fechaReal,
    responsableProyecto: s.responsableProyecto,
    responsableDesarrollo: s.responsableDesarrollo,
    responsableImplantacion: s.responsableImplantacion,
    paso: p.paso,
    tituloPaso: p.titulo,
    resumenPaso: p.resumen,
    detalles: p.detalles,
    pendientes: p.pendientes,
    plantilla,
    asunto: borrador.asunto,
    cuerpo: borrador.cuerpo,
    // Vacio = "no pido a nadie": el backend usa su lista configurada y, si no hay, se lo
    // manda al propio remitente. Ningun destinatario se inventa en la pantalla.
    para: borrador.para,
  }
}
