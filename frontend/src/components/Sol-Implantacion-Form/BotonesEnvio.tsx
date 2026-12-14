import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Spinner } from "@/components/ui/spinner"
import { TriangleAlertIcon } from "lucide-react"
import type { SolImplantacionFormApi } from "./useSolImplantacionForm"

// 📌 PASOS DINAMICOS: "siguientePaso" es un indice del flujo, via trasPaso().
// ⭐ Unico disparador del HTTP 2. Se auto-bloquea con mutation.isPending.
//
// No recibe "hasta que paso" ni nada parecido: el envio manda SIEMPRE todo lo que este
// diligenciado, sin importar desde que paso se apreto. Quien decide que viaja es
// verificacionADto() en ./types, y este boton no sabe --ni tiene que saber-- del flujo.
// Antes recibia un indice "hasta donde enviar" que se pasaba en cada call site y que
// enviarCadena() ignoraba: un parametro muerto que hacia creer que el envio era parcial.
export function BotonesEnvio({
  siguientePaso,
  etiquetaSiguiente,
  deshabilitado = false,
  mutation,
  onEnviar,
  onContinuar,
}: {
  siguientePaso?: number
  etiquetaSiguiente?: string
  deshabilitado?: boolean
  mutation: SolImplantacionFormApi["cadenaMutation"]
  onEnviar: () => void
  onContinuar?: (paso: number) => void
}) {
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={onEnviar}
          disabled={deshabilitado || mutation.isPending}
          className="w-fit"
        >
          {mutation.isPending && <Spinner />}
          Finalizar y enviar
        </Button>
        {siguientePaso !== undefined && onContinuar && (
          <Button
            variant="outline"
            onClick={() => onContinuar(siguientePaso)}
            disabled={deshabilitado || mutation.isPending}
            className="w-fit"
          >
            {etiquetaSiguiente}
          </Button>
        )}
      </div>
      {mutation.isError && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertTitle>No se pudo enviar la verificación</AlertTitle>
          <AlertDescription>{(mutation.error as Error).message}</AlertDescription>
        </Alert>
      )}
    </>
  )
}
