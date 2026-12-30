import { useRef, useState } from 'react'
import { CheckCircle2Icon, CircleIcon, TriangleAlertIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { FieldGroup, FieldLabel, FieldSet } from '@/components/ui/field'
import { Progress } from '@/components/ui/progress'
import { CampoCatalogo } from './CampoCatalogo'
import { CampoResponsables } from './CampoResponsables'
import { CampoDatosProyecto } from './CampoDatosProyecto'
import { CampoComponentes } from './SolNImplantacionComponente'
import {
  componenteValido,
  type CampoComponente,
  type ComponenteEditable,
  type ConsultaAmbientes,
  type ConsultaEstados,
  type ConsultaResponsables,
  type ConsultaSistemas,
  type FormImplantacion,
} from './types'

const MARGEN_SCROLL = 80

function contenedorScrolleable(el: HTMLElement): HTMLElement | null {
  let actual = el.parentElement
  while (actual !== null && actual !== document.body) {
    const estilo = getComputedStyle(actual)
    const puedeScrollear =
      estilo.overflowY === 'auto' || estilo.overflowY === 'scroll'
    if (puedeScrollear && actual.scrollHeight > actual.clientHeight)
      return actual
    actual = actual.parentElement
  }
  return null
}

function enderezarAncestros(el: HTMLElement) {
  let actual = el.parentElement
  while (actual !== null && actual !== document.body) {
    const estilo = getComputedStyle(actual)
    if (estilo.overflowY === 'hidden' || estilo.overflowX === 'hidden') {
      // Un viewport de Embla sano esta siempre en 0: si no lo esta, alguien lo scrolleo.
      actual.scrollTop = 0
      actual.scrollLeft = 0
    }
    actual = actual.parentElement
  }
}

// NUNCA scrollIntoView() adentro de un paso: cada paso es un CarouselItem con
// overflow-y-auto dentro del viewport overflow-hidden de Embla (vertical, que mueve por
// translateY). scrollIntoView scrollea TODOS los ancestros scrolleables, incluido ese
// viewport, y Embla queda corrido sin forma de volver. Aca se scrollea UN contenedor a mano.
function desplazarA(el: HTMLElement | null) {
  if (el === null) return
  enderezarAncestros(el)
  const contenedor = contenedorScrolleable(el)
  if (contenedor === null) {
    // Fuera del carousel (el formulario tambien se inyecta suelto en otra pantalla).
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  const destino =
    contenedor.scrollTop +
    el.getBoundingClientRect().top -
    contenedor.getBoundingClientRect().top -
    MARGEN_SCROLL
  contenedor.scrollTo({ top: Math.max(0, destino), behavior: 'smooth' })
}

// El paso de registro completo: catalogo + responsables + datos del proyecto +
// componentes, con su barra de progreso y su boton de accion.
//
// La firma de los componentes es la MISMA que usa la pantalla: onAgregarComponente /
// onCambiarComponente / onQuitarComponente. Antes este archivo pedia "actualizarComponente"
// y la pantalla pasaba "onCambiarComponente": faltaba una prop obligatoria y sobraba una
// desconocida, los dos errores del mismo renglon.
//
// "componentesCompletos" ya no es una prop: se calcula aca con componenteValido(), el mismo
// criterio que usa el hook para habilitar el envio. Era un dato derivado viajando como
// parametro, y la pantalla no lo pasaba.
export function CampoRegistroSol({
  form,
  idPrefix,
  estadosQuery,
  sistemasQuery,
  responsablesQuery,
  ambientesQuery,
  mostrarPlaceholder = true,
  mostrarEjemplos = true,
  estadoSoloLectura = false,
  ambienteSoloLectura = false,
  estadoOculto = false,
  ambienteOculto = false,
  componentes,
  onAgregarComponente,
  onCambiarComponente,
  onQuitarComponente,
  componentesCargando = false,
  catalogoCompleto,
  responsablesCompletos,
  datosProyectoCompletos,
  etiquetaAccion,
  onAccion,
  deshabilitarAccion = false,
}: {
  form: FormImplantacion
  idPrefix: string
  estadosQuery: ConsultaEstados
  sistemasQuery: ConsultaSistemas
  responsablesQuery: ConsultaResponsables
  ambientesQuery: ConsultaAmbientes
  mostrarPlaceholder?: boolean
  mostrarEjemplos?: boolean
  // 🔒 Pasan tal cual a CampoCatalogo: este componente no decide nada, solo los lleva.
  estadoSoloLectura?: boolean
  ambienteSoloLectura?: boolean
  // 🙈 Idem: ocultan el campo entero en vez de dejarlo en gris. Los usa el alta.
  estadoOculto?: boolean
  ambienteOculto?: boolean
  componentes: ComponenteEditable[]
  onAgregarComponente: () => void
  onCambiarComponente: (
    indice: number,
    campo: CampoComponente,
    valor: string,
  ) => void
  onQuitarComponente: (indice: number) => void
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

  // REGLA DE NEGOCIO: al menos un componente con nombre y version. Una fila en blanco no
  // cuenta: se descarta al enviar.
  const componentesCompletos = componentes.some(componenteValido)

  const secciones = [
    {
      id: 'catalogo',
      etiqueta: 'Catálogo',
      ref: refCatalogo,
      completo: catalogoCompleto,
    },
    {
      id: 'responsables',
      etiqueta: 'Responsables',
      ref: refResponsables,
      completo: responsablesCompletos,
    },
    {
      id: 'proyecto',
      etiqueta: 'Datos del proyecto',
      ref: refDatosProyecto,
      completo: datosProyectoCompletos,
    },
    // REGLA DE NEGOCIO: los componentes son obligatorios, asi que cuentan para el progreso
    // igual que las otras tres secciones (y el boton de arriba lleva hasta ellos).
    {
      id: 'componentes',
      etiqueta: 'Componentes',
      ref: refComponentes,
      completo: componentesCompletos,
    },
  ]
  const completadas = secciones.filter((s) => s.completo).length
  const progreso = Math.round((completadas / secciones.length) * 100)
  const formularioCompleto = completadas === secciones.length
  const mostrarProgreso = intento || progreso > 0

  function manejarAccion() {
    if (!formularioCompleto) {
      setIntento(true)
      desplazarA(
        (secciones.find((s) => !s.completo)?.ref ?? refCatalogo).current,
      )
      return
    }
    onAccion()
  }

  return (
    <div className="@container space-y-4">
      {/* Atajos a cada seccion + progreso. */}
      <div className="flex flex-col gap-3 @3xl:flex-row @3xl:items-start @3xl:justify-between">
        <div className="flex flex-wrap gap-2">
          {secciones.map((s) => {
            const falta = intento && !s.completo
            return (
              <Button
                key={s.id}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => desplazarA(s.ref.current)}
                className={cn(falta && 'border-alerta text-alerta-texto')}
              >
                {s.completo ? (
                  <CheckCircle2Icon className="text-primary" />
                ) : falta ? (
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
            <p
              className={cn(
                'text-xs text-muted-foreground',
                intento && !formularioCompleto && 'text-alerta-texto',
              )}
            >
              {formularioCompleto
                ? 'Todo lo necesario está completo.'
                : `${completadas} de ${secciones.length} secciones completas -- revisá lo que falta marcado arriba.`}
            </p>
          </div>
        )}
      </div>

      {/* Las tres secciones conviven en una grilla: en una pantalla de PC entran una al
          lado de la otra y se ven TODAS juntas, en vez de una columna angosta de tres
          metros. */}
      <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-2 @6xl:grid-cols-12">
        <div
          ref={refCatalogo}
          className={cn(
            'scroll-mt-20 rounded-lg border p-3 @6xl:col-span-3',
            intento && !catalogoCompleto && 'border-alerta bg-alerta/5',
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
                estadoSoloLectura={estadoSoloLectura}
                ambienteSoloLectura={ambienteSoloLectura}
                estadoOculto={estadoOculto}
                ambienteOculto={ambienteOculto}
                marcarFaltantes={intento}
              />
            </FieldSet>
          </FieldGroup>
        </div>

        <div
          ref={refResponsables}
          className={cn(
            'scroll-mt-20 rounded-lg border p-3 @6xl:col-span-3',
            intento && !responsablesCompletos && 'border-alerta bg-alerta/5',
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
            'scroll-mt-20 rounded-lg border p-3 @3xl:col-span-2 @6xl:col-span-6',
            intento && !datosProyectoCompletos && 'border-alerta bg-alerta/5',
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
          componentes={componentes}
          agregarComponente={onAgregarComponente}
          quitarComponente={onQuitarComponente}
          actualizarComponente={onCambiarComponente}
          componentesCompletos={componentesCompletos}
          cargando={componentesCargando}
        />
      </div>

      <Button
        type="button"
        onClick={manejarAccion}
        disabled={deshabilitarAccion}
        className="w-fit"
      >
        {etiquetaAccion}
      </Button>
    </div>
  )
}
