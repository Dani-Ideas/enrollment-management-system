import { CheckCircle2Icon, LockIcon, ThumbsDownIcon, ThumbsUpIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

// 🚦 EL VISTO BUENO DE UN PANEL -- las dos acciones y el cartel de en qué estado está.
//
// Presentacional, como el resto de los Campo*: no sabe cuál de las tres banderas maneja ni
// contra qué endpoint se firma. La cascada, el PUT y el orden viven en
// useSolImplantacionForm; acá sólo se decide qué se ve.
//
// ❗ "Negar visto bueno" NO se deshabilita NUNCA, ni firmado ni sin firmar. Firmado, es el
//    único camino de vuelta desde el solo lectura: si se apagara junto con el resto del
//    panel, una firma equivocada quedaría clavada para siempre. Sin firmar, porque un panel
//    se puede rechazar de entrada -- negar no es "deshacer el sí", es el otro veredicto, y
//    no pasa por la cascada.
//
// ❗ Negar no es "deshacer esta firma": el backend sólo acepta los prefijos de la cadena,
//    así que negar en cualquiera de los tres baja las tres. El texto del botón lo dice,
//    porque un usuario que cree que sólo está corrigiendo su propio panel se lleva una
//    sorpresa cara.
export function CampoVistoBueno({
  firmado,
  habilitado,
  motivo,
  anulaOtros = false,
  guardando = false,
  onDar,
  onNegar,
}: {
  firmado: boolean
  // ¿Se puede firmar ahora? false = o le falta el visto bueno anterior de la cascada, o el
  // panel tiene algo escrito sin guardar.
  habilitado: boolean
  // Por qué no se puede firmar todavía. Sólo se dibuja si `habilitado` es false.
  motivo?: string
  // ¿Hay alguna otra firma puesta que esta negación se va a llevar puesta? Decide el texto
  // del botón: sin nada firmado, "anula los tres" no significa nada y asusta de gusto.
  anulaOtros?: boolean
  guardando?: boolean
  onDar: () => void
  onNegar: () => void
}) {
  const textoNegar = anulaOtros
    ? 'Negar visto bueno (anula los tres)'
    : 'Negar visto bueno'

  if (firmado) {
    return (
      <div className="space-y-2 rounded-md border border-primary/40 bg-primary/5 px-3 py-2">
        <p className="flex items-center gap-2 text-sm font-medium">
          <CheckCircle2Icon className="size-4 text-primary" />
          Visto bueno dado
        </p>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <LockIcon className="size-3.5" />
          El panel quedó en sólo lectura. Para volver a editarlo hay que negar el visto
          bueno.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={onNegar}
          disabled={guardando}
        >
          {guardando ? <Spinner /> : <ThumbsDownIcon />}
          {textoNegar}
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-2 border-t pt-3">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          className="w-fit"
          onClick={onDar}
          disabled={!habilitado || guardando}
        >
          {guardando ? <Spinner /> : <ThumbsUpIcon />}
          Dar visto bueno
        </Button>
        {/* ❗ NEGAR NO PIDE HABER APROBADO. Se puede rechazar un panel de entrada, sin
            pasar por el si: negar es el unico veredicto que no depende de la cascada.
            Por eso no mira `habilitado`. */}
        <Button
          type="button"
          variant="outline"
          className="w-fit"
          onClick={onNegar}
          disabled={guardando}
        >
          {guardando ? <Spinner /> : <ThumbsDownIcon />}
          {textoNegar}
        </Button>
      </div>
      {/* Ámbar y no rojo: no falló nada, falta algo. Mismo criterio que claseFaltante(). */}
      {!habilitado && motivo !== undefined && (
        <p className="rounded border border-alerta bg-alerta/10 px-2 py-1 text-xs text-alerta-texto">
          {motivo}
        </p>
      )}
    </div>
  )
}
