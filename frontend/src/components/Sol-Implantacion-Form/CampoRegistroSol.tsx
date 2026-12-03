import { useRef, useState } from "react"
import { CheckCircle2Icon, CircleIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field"
import { Progress } from "@/components/ui/progress"
import { CampoCatalogo } from "./CampoCatalogo"
import { CampoResponsables } from "./CampoResponsables"
import { CampoDatosProyecto } from "./CampoDatosProyecto"
import { CampoComponentes } from "./CampoComponentes"
import type { CampoComponente, ComponenteEditable } from "./types"
import type { SolImplantacionFormApi } from "./useSolImplantacionForm"

interface Catalogo {
  data: { id: number; estado?: string; nombre?: string }[] | undefined
  isLoading: boolean
}
interface CatalogoResponsable {
  data: { id: number; nombreLargo: string }[] | undefined
  isLoading: boolean
}

// Alto de la barra pegajosa de arriba: lo que hay que descontar para que la seccion a la
// que se salta no quede tapada por ella.
const MARGEN_SCROLL = 80

// El scroll de un paso NO es el de la pagina: cada paso es un CarouselItem con
// overflow-y-auto adentro del viewport de Embla, que es overflow-hidden y se mueve con
// translateY (el carousel es orientation="vertical").
//
// scrollIntoView() mueve TODOS los ancestros scrolleables, y un elemento overflow-hidden
// igual se puede scrollear por codigo. Al correrse el viewport, Embla -- que posiciona por
// transform y no sabe nada de ese scroll -- queda desfasado: el paso se ve corrido, el
// stepper ya no coincide con lo que se muestra y no hay forma de volver arriba. Era el
// "se traba" que aparecia al apretar Siguiente con el formulario incompleto.
//
// La solucion es no usar scrollIntoView: se scrollea A MANO un unico contenedor y se les
// devuelve el 0 a los ancestros hidden, que tambien cura el estado ya desfasado.
function contenedorScrolleable(el: HTMLElement): HTMLElement | null {
  let actual = el.parentElement
  while (actual !== null && actual !== document.body) {
    const estilo = getComputedStyle(actual)
    const puedeScrollear = estilo.overflowY === "auto" || estilo.overflowY === "scroll"
    if (puedeScrollear && actual.scrollHeight > actual.clientHeight) return actual
    actual = actual.parentElement
  }
  return null
}

function enderezarAncestros(el: HTMLElement) {
  let actual = el.parentElement
  while (actual !== null && actual !== document.body) {
    const estilo = getComputedStyle(actual)
    if (estilo.overflowY === "hidden" || estilo.overflowX === "hidden") {
      // Un viewport de Embla sano esta siempre en 0: si no lo esta, alguien lo scrolleo.
      actual.scrollTop = 0
      actual.scrollLeft = 0
    }
    actual = actual.parentElement
  }
}

function desplazarA(el: HTMLElement | null) {
  if (el === null) return
  enderezarAncestros(el)
  const contenedor = contenedorScrolleable(el)
  if (contenedor === null) {
    // Fuera del carousel (el formulario tambien se inyecta suelto en DrillMenu2).
    el.scrollIntoView({ behavior: "smooth", block: "start" })
    return
  }
  const destino =
    contenedor.scrollTop +
    el.getBoundingClientRect().top -
    contenedor.getBoundingClientRect().top -
    MARGEN_SCROLL
  contenedor.scrollTo({ top: Math.max(0, destino), behavior: "smooth" })
}

export function CampoRegistroSol({
  form,
  idPrefix,
  estadosQuery,
  sistemasQuery,
  responsablesQuery,
  ambientesQuery,
  mostrarPlaceholder = true,
  mostrarEjemplos = true,
  componentes,
  onAgregarComponente,
  onCambiarComponente,
  onQuitarComponente,
  descripcionAyudaComponentes,
  componentesCargando = false,
  catalogoCompleto,
  responsablesCompletos,
  datosProyectoCompletos,
  etiquetaAccion,
  onAccion,
  deshabilitarAccion = false,
}: {
  form: SolImplantacionFormApi["form"]
  idPrefix: string
  estadosQuery: Catalogo
  sistemasQuery: Catalogo
  responsablesQuery: CatalogoResponsable
  ambientesQuery: Catalogo
  mostrarPlaceholder?: boolean
  mostrarEjemplos?: boolean
  componentes: ComponenteEditable[]
  onAgregarComponente: () => void
  onCambiarComponente: (indice: number, campo: CampoComponente, valor: string) => void
  onQuitarComponente: (indice: number) => void
  descripcionAyudaComponentes: string
  componentesCargando?: boolean
  catalogoCompleto: boolean
  responsablesCompletos: boolean
  datosProyectoCompletos: boolean
  etiquetaAccion: string
  onAccion: () => void
  deshabilitarAccion?: boolean
}) {
  const refCatalogo = useRef<HTMLDivElement>(null)
  const refResponsables = useRef<HTMLDivElement>(null)
  const refDatosProyecto = useRef<HTMLDivElement>(null)
  const refComponentes = useRef<HTMLDivElement>(null)

  // 🎨 PALETA: hasta que el usuario no intenta seguir, nada se pinta de ambar. Nadie
  // quiere abrir un formulario en blanco y encontrarlo entero marcado como incompleto.
  const [intento, setIntento] = useState(false)

  // REGLA DE NEGOCIO: al menos un componente con descripcion (una fila en blanco no cuenta).
  const hayAlMenosUnComponente = componentes.some((c) => c.descripcion.trim() !== "")

  const secciones = [
    { id: "catalogo", etiqueta: "Catálogo", ref: refCatalogo, completo: catalogoCompleto },
    { id: "responsables", etiqueta: "Responsables", ref: refResponsables, completo: responsablesCompletos },
    { id: "proyecto", etiqueta: "Datos del proyecto", ref: refDatosProyecto, completo: datosProyectoCompletos },
    // REGLA DE NEGOCIO: los componentes son obligatorios, asi que cuentan para el progreso
    // igual que las otras tres secciones (y el boton de arriba lleva hasta ellos).
    { id: "componentes", etiqueta: "Componentes", ref: refComponentes, completo: hayAlMenosUnComponente },
  ]
  const completadas = secciones.filter((s) => s.completo).length
  const progreso = Math.round((completadas / secciones.length) * 100)
  const formularioCompleto = completadas === secciones.length
  const mostrarProgreso = intento || progreso > 0

  function manejarAccion() {
    if (!formularioCompleto) {
      setIntento(true)
      desplazarA((secciones.find((s) => !s.completo)?.ref ?? refCatalogo).current)
      return
    }
    onAccion()
  }

  // @container: toda la pantalla se acomoda al ancho de ESTE bloque (vive dentro de una
  // tarjeta, que a su vez vive dentro de un ResizablePanel), no al de la ventana.
  return (
    <div className="@container space-y-4">
      <div className="sticky top-0 z-10 flex flex-col gap-2 bg-background pb-2 @3xl:flex-row @3xl:items-center @3xl:justify-between">
        <div className="flex flex-wrap gap-2">
          {secciones.map((s) => {
            const marcada = intento && !s.completo
            return (
              <Button
                key={s.id}
                type="button"
                variant={s.completo ? "secondary" : "outline"}
                size="sm"
                onClick={() => desplazarA(s.ref.current)}
                className={cn(marcada && "border-alerta text-alerta-texto")}
              >
                {s.completo ? (
                  <CheckCircle2Icon className="text-primary" />
                ) : marcada ? (
                  <TriangleAlertIcon className="text-alerta-texto" />
                ) : (
                  <CircleIcon className="text-muted-foreground" />
                )}
                {s.etiqueta}
              </Button>
            )
          })}
        </div>
        {mostrarProgreso && (
          <div className="space-y-1 @3xl:w-80 @3xl:shrink-0">
            <Progress value={progreso} />
            <p className={cn("text-xs text-muted-foreground", intento && !formularioCompleto && "text-alerta-texto")}>
              {formularioCompleto
                ? "Todo lo necesario está completo."
                : `${completadas} de ${secciones.length} secciones completas -- revisá lo que falta marcado arriba.`}
            </p>
          </div>
        )}
      </div>

      {/* Las tres secciones conviven en una grilla: en una pantalla de PC entran una al
          lado de la otra y se ven TODAS juntas, en vez de una columna angosta de tres
          metros. Los separadores se van: con las secciones en columnas, el borde de cada
          bloque ya hace de division. */}
      <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-2 @6xl:grid-cols-12">
        <div
          ref={refCatalogo}
          className={cn(
            "scroll-mt-20 rounded-lg border p-3 @6xl:col-span-3",
            intento && !catalogoCompleto && "border-alerta bg-alerta/5",
          )}
        >
          <FieldGroup>
            <FieldSet>
              <FieldLabel>Catálogo</FieldLabel>
              <CampoCatalogo
                form={form}
                idPrefix={idPrefix}
                estadosQuery={estadosQuery}
                sistemasQuery={sistemasQuery}
                ambientesQuery={ambientesQuery}
                mostrarPlaceholder={mostrarPlaceholder}
                marcarFaltantes={intento}
              />
            </FieldSet>
          </FieldGroup>
        </div>

        <div
          ref={refResponsables}
          className={cn(
            "scroll-mt-20 rounded-lg border p-3 @6xl:col-span-3",
            intento && !responsablesCompletos && "border-alerta bg-alerta/5",
          )}
        >
          <FieldGroup>
            <FieldSet>
              <FieldLabel>Responsables</FieldLabel>
              <CampoResponsables
                form={form}
                idPrefix={idPrefix}
                responsablesQuery={responsablesQuery}
                mostrarPlaceholder={mostrarPlaceholder}
                marcarFaltantes={intento}
              />
            </FieldSet>
          </FieldGroup>
        </div>

        {/* El de datos del proyecto lleva 5 campos contra 3 de los otros dos: se lleva el
            doble de ancho para que las tres columnas queden parejas de alto. */}
        <div
          ref={refDatosProyecto}
          className={cn(
            "scroll-mt-20 rounded-lg border p-3 @3xl:col-span-2 @6xl:col-span-6",
            intento && !datosProyectoCompletos && "border-alerta bg-alerta/5",
          )}
        >
          <FieldGroup>
            <FieldSet>
              <FieldLabel>Datos del proyecto</FieldLabel>
              <CampoDatosProyecto
                form={form}
                idPrefix={idPrefix}
                mostrarEjemplos={mostrarEjemplos}
                marcarFaltantes={intento}
              />
            </FieldSet>
          </FieldGroup>
        </div>
      </div>

      <div ref={refComponentes} className="scroll-mt-20">
        <CampoComponentes
          items={componentes}
          onAgregar={onAgregarComponente}
          onCambiar={onCambiarComponente}
          onQuitar={onQuitarComponente}
          descripcionAyuda={descripcionAyudaComponentes}
          cargando={componentesCargando}
          marcarFaltantes={intento}
        />
      </div>

      <Button type="button" onClick={manejarAccion} disabled={deshabilitarAccion} className="w-fit">
        {etiquetaAccion}
      </Button>
    </div>
  )
}
