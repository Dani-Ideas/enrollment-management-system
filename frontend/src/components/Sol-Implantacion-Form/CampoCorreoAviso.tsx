import { useState } from "react"
import { CheckIcon, MailIcon, RotateCcwIcon, SendIcon, SparklesIcon, XIcon } from "lucide-react"
import {
  enviarCorreo,
  enviarPruebaDeCorreo,
  estadoDePrueba,
  type CorreoBorrador,
  type CorreoRequest,
  type CorreoResultado,
} from "@/api/notificaciones"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import {
  pedidoDeCorreo,
  plantillaCorreo,
  PLANTILLAS,
  PLANTILLA_POR_DEFECTO,
  type ContextoPaso,
  type ContextoSolicitud,
  type PlantillaId,
} from "./plantillasCorreo"

// 📧 CORREOS DE AVISO -- ARCHIVO COMPLETO: el boton, el selector de plantilla y el
// borrador editable.
//
// EL ENVIO ES REAL: POST /api/v2/correos/implantacion -> TransmisionServiceImpl -> SMTP.
// La UNICA excepcion es la prop `pantomima`: con ella el correo se arma y se muestra igual
// pero NO se llama al endpoint. Es para el aviso del visto bueno, que se pidio de adorno.
// No es un modo de prueba: el toast dice que no se mando, porque creer que salio es peor.
// Dos cosas que se ven en pantalla y conviene no "arreglar":
//
//   - "Para" NO es obligatorio. Vacio significa "a los tres responsables de la solicitud",
//     que es el caso normal: sus direcciones estan en MINIFORMRESP.CORREO y el servidor las
//     resuelve solo. Lo que se escriba ahi es un PEDIDO, y el servidor descarta lo que no
//     este autorizado (api/notificaciones.ts lo explica);
//   - el aviso dice A QUIEN le llego, con la lista que devolvio el servidor, y no la que se
//     escribio. Y si el servidor no tiene SMTP configurado, lo dice: que el usuario crea
//     que mando un correo que no se mando es peor que no tener la funcion.
//
// EL TOAST ES EL COMPROBANTE del envio, no un "listo" y chau. Dice las tres cosas que hay
// que poder verificar sin abrir nada: a QUIEN se mando, si se MANDO, y si el servidor de
// correo CONFIRMO la salida o no. Lo mismo queda en la consola del navegador
// (api/notificaciones.ts) y en el log de GlassFish.
//
// Este componente NO sabe en que paso vive: recibe el contexto del paso ya armado
// (contextoDelPaso() en plantillasCorreo.ts), asi que ponerlo en otro paso es pasarle otro
// ContextoPaso y nada mas.
//
// No es una ventana flotante: el borrador se INYECTA debajo del boton, dentro del mismo
// paso. Asi el usuario ve el correo sin perder de vista lo que acaba de cargar, y es la
// misma regla que sigue el resto de la app (nada tapa ni reemplaza lo anterior).
//
// OJO: nada de scrollIntoView aca. Cada paso es un CarouselItem dentro del viewport de
// Embla, y scrollIntoView mueve tambien ese viewport y lo deja descuadrado sin vuelta.
// El comprobante: un toast por cada uno de los cuatro desenlaces posibles. Los tres datos
// (para / enviado / confirmado) van siempre, aunque el envio haya fallado -- sobre todo si
// fallo, que es cuando hacen falta.
function comprobanteDe(resultado: CorreoResultado): {
  type: "success" | "warning" | "error"
  title: string
  description: string
} {
  const para =
    resultado.destinatarios.length === 0
      ? "Para: (nadie)"
      : `Para: ${resultado.destinatarios.join(", ")}`

  if (resultado.fallo) {
    return {
      type: "error",
      title: "No se envió: el servidor de correo lo rechazó",
      description: `${para}\nEnviado: no\nConfirmado: no\n${resultado.mensaje}`,
    }
  }

  if (resultado.destinatarios.length === 0) {
    return {
      type: "warning",
      title: "No se envió: el correo no tenía destinatarios",
      description: `${para}\nEnviado: no\nConfirmado: no\n${resultado.mensaje}`,
    }
  }

  if (resultado.simulado) {
    return {
      type: "warning",
      title: "Preparado, pero SIN confirmar",
      description:
        `${para}\nEnviado: no salió a la red\nConfirmado: no — el servidor no tiene ` +
        `configurado el recurso de correo, así que el mensaje quedó en su log.\n${resultado.mensaje}`,
    }
  }

  return {
    type: "success",
    title: "Enviado y confirmado",
    description: `${para}\nEnviado: sí\nConfirmado: sí, el servidor de correo lo aceptó.`,
  }
}

export function CampoCorreoAviso({
  solicitud,
  contextoPaso,
  idPrefix,
  disabled = false,
  pantomima = false,
}: {
  solicitud: ContextoSolicitud
  contextoPaso: ContextoPaso
  idPrefix: string
  disabled?: boolean
  pantomima?: boolean
}) {
  const [abierto, setAbierto] = useState(false)
  const [plantilla, setPlantilla] = useState<PlantillaId>(PLANTILLA_POR_DEFECTO)
  const [borrador, setBorrador] = useState<CorreoBorrador | null>(null)
  const [enviando, setEnviando] = useState(false)
  // ⭐ La prueba minima corre aparte del envio de verdad: su propio estado para que un
  // boton no bloquee al otro.
  const [probando, setProbando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  // La plantilla se arma al ABRIR y al CAMBIAR de plantilla, no al montar: asi toma los
  // datos como estan en ese momento (actividades cargadas, Vo.Bo. recien calculado) y no
  // los de hace tres pasos.
  function abrir() {
    setBorrador(plantillaCorreo(plantilla, solicitud, contextoPaso))
    setAbierto(true)
  }

  // Cambiar de plantilla reescribe asunto y cuerpo, pero RESPETA el destinatario: eso lo
  // aporto el usuario, no la plantilla.
  function elegirPlantilla(id: PlantillaId) {
    setPlantilla(id)
    setBorrador((anterior) => ({
      ...plantillaCorreo(id, solicitud, contextoPaso),
      para: anterior?.para ?? "",
    }))
  }

  function cambiar(campo: keyof CorreoBorrador, valor: string) {
    setBorrador((anterior) => (anterior === null ? anterior : { ...anterior, [campo]: valor }))
  }

  // El pedido que viaja al backend lo arma pedidoDeCorreo(), compartido con el envio
  // automatico de FormularioImplantaciones: un solo lugar donde se decide que se manda.
  function pedido(editado: CorreoBorrador): CorreoRequest {
    return pedidoDeCorreo(solicitud, contextoPaso, plantilla, editado)
  }

  async function enviar() {
    if (borrador === null) return

    // 🎭 LA PANTOMIMA. Se corta ANTES de la red, no en el servidor: asi no depende de
    // que GlassFish tenga o no configurado el correo.
    if (pantomima) {
      setEnviado(true)
      setAbierto(false)
      toast.add({
        type: "warning",
        title: "Simulado: no se envió ningún correo",
        description:
          `${contextoPaso.titulo}\nEnviado: no\nConfirmado: no\nEste aviso es de muestra: ` +
          "el borrador se arma completo pero no sale de la pantalla.",
      })
      return
    }

    setEnviando(true)
    try {
      const { resultado } = await enviarCorreo(pedido(borrador))
      const comprobante = comprobanteDe(resultado)

      // El borrador se cierra SOLO si el correo salio de verdad. Simulado, sin
      // destinatarios o rechazado lo dejan abierto a proposito: todavia hay algo que
      // arreglar, y cerrar la pantalla daria por terminado algo que no termino.
      if (resultado.enviado && !resultado.simulado) {
        setEnviado(true)
        setAbierto(false)
      }
      toast.add(comprobante)
    } catch (error) {
      toast.add({
        type: "error",
        title: `No se pudo enviar el correo de ${contextoPaso.titulo}`,
        description: `Enviado: no\nConfirmado: no\n${(error as Error).message}`,
      })
    } finally {
      setEnviando(false)
    }
  }

  // ⭐ LA VERSION MINIMA. No comparte NADA con enviar(): ni plantilla, ni borrador, ni
  // destinatarios. Esa es toda la gracia -- si este correo llega y el otro no, el problema
  // esta justo en lo que no comparten.
  async function probar() {
    setProbando(true)
    try {
      const resultado = await enviarPruebaDeCorreo({
        pantalla: "FormularioImplantaciones",
        paso: contextoPaso.paso,
        solicitudId: solicitud.solicitudId,
        nota: `Prueba disparada desde el paso "${contextoPaso.titulo}"`,
      })
      toast.add({
        type: resultado.fallo ? "error" : resultado.simulado ? "warning" : "success",
        title: `⭐ Prueba: ${estadoDePrueba(resultado)}`,
        description: [
          `Asunto: ${resultado.asunto}`,
          `Para: ${resultado.destinatarios.join(", ") || "(ninguno)"}`,
          resultado.mensaje,
          "El detalle del camino esta en el log del servidor: grep CORREO server.log",
        ].join("\n"),
      })
    } catch (error) {
      toast.add({
        type: "error",
        title: "⭐ La prueba de correo no llego al servidor",
        description: (error as Error).message,
      })
    } finally {
      setProbando(false)
    }
  }

  if (!abierto) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={abrir} disabled={disabled} className="w-fit">
          <MailIcon />
          {enviado ? "Volver a preparar el correo" : "Preparar un correo de aviso"}
        </Button>
        {/* ⭐ Visible tambien con el panel cerrado: es la herramienta que se usa JUSTO
            cuando lo demas no anda. En la pantomima no va: prueba el camino real. */}
        {!pantomima && (
          <Button
            variant="ghost"
            size="sm"
            onClick={probar}
            disabled={probando}
            className="w-fit"
          >
            <SparklesIcon />
            {probando ? "Probando…" : "Probar envio"}
          </Button>
        )}
        {enviado && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <CheckIcon className="size-3.5" />
            {pantomima ? "Simulado, no se envió" : "Enviado"}
          </span>
        )}
      </div>
    )
  }

  const descripcionPlantilla = PLANTILLAS.find((p) => p.id === plantilla)?.descripcion ?? ""

  return (
    <div className="space-y-3 rounded-lg border border-dashed border-input p-3">
      {pantomima && (
        <p className="rounded border border-alerta bg-alerta/10 px-3 py-2 text-xs text-alerta-texto">
          Este correo es de muestra: se arma completo y se puede editar, pero al enviarlo no
          sale nada. Nadie lo va a recibir.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-medium">Correo de {contextoPaso.titulo}</h4>
        <Button variant="outline" size="sm" onClick={() => setAbierto(false)} disabled={enviando}>
          <XIcon />
          Cancelar
        </Button>
      </div>

      <Field>
        <FieldLabel htmlFor={`${idPrefix}-correo-plantilla`}>Plantilla</FieldLabel>
        <NativeSelect
          id={`${idPrefix}-correo-plantilla`}
          value={plantilla}
          onChange={(e) => elegirPlantilla(e.target.value as PlantillaId)}
          disabled={enviando}
        >
          {PLANTILLAS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre}
            </option>
          ))}
        </NativeSelect>
        <p className="text-xs text-muted-foreground">
          {descripcionPlantilla} Se arma con los datos de la solicitud y con lo cargado en este
          paso. Todo es editable, y el destinatario lo ponés vos.
        </p>
      </Field>

      <Field>
        <FieldLabel htmlFor={`${idPrefix}-correo-para`}>Para (opcional)</FieldLabel>
        <Input
          id={`${idPrefix}-correo-para`}
          value={borrador?.para ?? ""}
          onChange={(e) => cambiar("para", e.target.value)}
          placeholder="vacío = a los responsables de la solicitud"
          disabled={enviando}
        />
        <p className="text-xs text-muted-foreground">
          Si lo dejás vacío, el correo va a los tres responsables de la solicitud. El
          servidor sólo acepta direcciones autorizadas: las demás las descarta.
        </p>
      </Field>

      <Field>
        <FieldLabel htmlFor={`${idPrefix}-correo-asunto`}>Asunto</FieldLabel>
        <Input
          id={`${idPrefix}-correo-asunto`}
          value={borrador?.asunto ?? ""}
          onChange={(e) => cambiar("asunto", e.target.value)}
          disabled={enviando}
        />
      </Field>

      <Field>
        <FieldLabel htmlFor={`${idPrefix}-correo-cuerpo`}>Mensaje</FieldLabel>
        <Textarea
          id={`${idPrefix}-correo-cuerpo`}
          value={borrador?.cuerpo ?? ""}
          onChange={(e) => cambiar("cuerpo", e.target.value)}
          rows={14}
          disabled={enviando}
          className="font-mono text-xs"
        />
      </Field>

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void enviar()} disabled={enviando} className="w-fit">
          <SendIcon />
          {enviando ? "Enviando…" : pantomima ? "Enviar (simulado)" : "Enviar"}
        </Button>
        <Button
          variant="outline"
          onClick={() => elegirPlantilla(plantilla)}
          disabled={enviando}
          className="w-fit"
        >
          <RotateCcwIcon />
          Restablecer la plantilla
        </Button>
      </div>
    </div>
  )
}
