import { useState } from "react"
import { CheckIcon, MailIcon, RotateCcwIcon, SendIcon, XIcon } from "lucide-react"
import { cn } from "cn"
import { enviarCorreo, type CorreoBorrador } from "@/api/notificaciones"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import {
  plantillaCorreo,
  PLANTILLAS,
  PLANTILLA_POR_DEFECTO,
  type ContextoPaso,
  type ContextoSolicitud,
  type PlantillaId,
} from "./plantillasCorreo"
import { claseFaltante } from "./types"

// 📧 CORREOS DE AVISO -- ARCHIVO COMPLETO: el boton, el selector de plantilla y el
// borrador editable.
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
export function CampoCorreoAviso({
  solicitud,
  contextoPaso,
  idPrefix,
  disabled = false,
}: {
  solicitud: ContextoSolicitud
  contextoPaso: ContextoPaso
  idPrefix: string
  disabled?: boolean
}) {
  const [abierto, setAbierto] = useState(false)
  const [plantilla, setPlantilla] = useState<PlantillaId>(PLANTILLA_POR_DEFECTO)
  const [borrador, setBorrador] = useState<CorreoBorrador | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  // El destinatario es obligatorio, pero no se marca en ambar antes de que el usuario
  // intente mandar: marcar un campo que todavia no toco es gritarle de arranque.
  const [intentoEnvio, setIntentoEnvio] = useState(false)

  // La plantilla se arma al ABRIR y al CAMBIAR de plantilla, no al montar: asi toma los
  // datos como estan en ese momento (actividades cargadas, Vo.Bo. recien calculado) y no
  // los de hace tres pasos.
  function abrir() {
    setBorrador(plantillaCorreo(plantilla, solicitud, contextoPaso))
    setIntentoEnvio(false)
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

  async function enviar() {
    if (borrador === null) return
    setIntentoEnvio(true)
    if (borrador.para.trim() === "") return

    setEnviando(true)
    try {
      await enviarCorreo({
        ...borrador,
        paso: contextoPaso.paso,
        plantilla,
        solicitudId: solicitud.solicitudId,
      })
      setEnviado(true)
      setAbierto(false)
      toast.add({
        type: "success",
        title: `Se envió el correo de ${contextoPaso.titulo}`,
        description: "Todavía no hay servicio de correo: el envío quedó en la consola del navegador.",
      })
    } catch (error) {
      toast.add({
        type: "error",
        title: `No se pudo enviar el correo de ${contextoPaso.titulo}`,
        description: (error as Error).message,
      })
    } finally {
      setEnviando(false)
    }
  }

  if (!abierto) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={abrir} disabled={disabled} className="w-fit">
          <MailIcon />
          {enviado ? "Volver a preparar el correo" : "Preparar un correo de aviso"}
        </Button>
        {enviado && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <CheckIcon className="size-3.5" />
            Enviado
          </span>
        )}
      </div>
    )
  }

  const paraVacio = borrador === null || borrador.para.trim() === ""
  const descripcionPlantilla = PLANTILLAS.find((p) => p.id === plantilla)?.descripcion ?? ""

  return (
    <div className="space-y-3 rounded-lg border border-dashed border-input p-3">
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
        <FieldLabel htmlFor={`${idPrefix}-correo-para`}>Para</FieldLabel>
        <Input
          id={`${idPrefix}-correo-para`}
          value={borrador?.para ?? ""}
          onChange={(e) => cambiar("para", e.target.value)}
          placeholder="nombre@dominio.com, otro@dominio.com"
          disabled={enviando}
          className={cn(claseFaltante(paraVacio, intentoEnvio))}
        />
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
          {enviando ? "Enviando…" : "Enviar"}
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

      {intentoEnvio && paraVacio && (
        <p className="text-xs text-alerta-texto">Falta el destinatario.</p>
      )}
    </div>
  )
}
