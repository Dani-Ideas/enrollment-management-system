import { useEffect, useRef, useState, type ReactNode } from "react"
import { useNavigate, type LinkProps, type NavigateOptions } from "@tanstack/react-router"
import { ChevronRightIcon, type LucideIcon } from "lucide-react"
import { cn } from "cn"
import { LimiteDeError } from "@/components/ui/LimiteDeError"
import { traza } from "@/lib/traza"

// 🧭 NAVEGACION -- ARCHIVO COMPLETO: DrillMenu2, el menu que apila niveles hacia abajo.
//
// Diferencias con DrillMenu (que queda intacto):
//   - Son bullet points en fila, no tarjetas con radio. Un nivel de 2 opciones ocupa UN
//     renglon, no dos: el ancho de una pantalla de PC se usa, y el alto queda para el
//     formulario.
//   - Los niveles NO se reemplazan: se apilan en el eje Y y todos siguen vivos, asi que
//     equivocarse de opcion se arregla con un clic arriba, sin volver atras.
//   - En vez de navegar, la hoja INYECTA contenido abajo (un formulario, un tablero, otro
//     menu: lo que sea que venga en "contenido").
//   - Sin el desenfoque/escala del original: nada se difumina.
export interface DrillMenu2Item {
  id: string
  label: string
  descripcion?: string
  icon?: LucideIcon
  submenu?: DrillMenu2Item[]
  // Hoja que NAVEGA a otra ruta, en vez de inyectar algo. Solo se usa cuando el item no
  // tiene submenu ni contenido: un item con submenu siempre abre su nivel.
  to?: LinkProps["to"]
  search?: Record<string, unknown>
  // Hoja: el bloque que se inyecta debajo al elegirla. Es un ReactNode ya creado (no una
  // funcion que se llama en el render): asi React lo monta como hijo normal y el contenido
  // puede tener sus propios hooks sin romper las reglas de hooks de este componente.
  contenido?: ReactNode
}

export function DrillMenu2({
  items,
  etiquetaNivel,
  className,
}: {
  items: DrillMenu2Item[]
  // Titulito de cada nivel ("Qué querés hacer", "En qué ambiente"...). Por defecto numera.
  etiquetaNivel?: (profundidad: number) => string
  className?: string
}) {
  const navigate = useNavigate()
  const [camino, setCamino] = useState<string[]>([])
  const bloqueRefs = useRef<(HTMLDivElement | null)[]>([])
  const contenidoRef = useRef<HTMLDivElement>(null)
  const caminoAnteriorRef = useRef<string>("")

  function listaEn(profundidad: number): DrillMenu2Item[] {
    let lista = items
    for (let i = 0; i < profundidad; i++) {
      const elegido = lista.find((x) => x.id === camino[i])
      if (elegido?.submenu === undefined) return []
      lista = elegido.submenu
    }
    return lista
  }

  function elegidoEn(profundidad: number): DrillMenu2Item | undefined {
    return listaEn(profundidad).find((x) => x.id === camino[profundidad])
  }

  // Un nivel por cada paso del camino, mas el siguiente si lo que se eligio tiene submenu.
  const niveles: DrillMenu2Item[][] = [listaEn(0)]
  for (let i = 0; i < camino.length; i++) {
    const elegido = elegidoEn(i)
    if (elegido?.submenu !== undefined && elegido.submenu.length > 0) {
      niveles.push(elegido.submenu)
    }
  }

  // La hoja es lo ultimo elegido que trae contenido. Si el usuario cambia una opcion de
  // arriba, el camino se corta ahi y esto vuelve a undefined solo.
  const hoja = camino.length === 0 ? undefined : elegidoEn(camino.length - 1)
  const contenido = hoja?.contenido

  traza("render del menu", {
    camino: camino.join("/"),
    niveles: niveles.length,
    hoja: hoja?.id ?? null,
    hayContenido: contenido !== undefined,
    // Si hoja es null con el camino lleno, el item que se eligio ya no esta en la lista:
    // los items se recalculan en cada render (useMenuSolicitudes) y si los ambientes se
    // vacian un instante, el id elegido deja de existir y el contenido se cae solo.
    idsDelUltimoNivel: listaEn(Math.max(camino.length - 1, 0)).map((x) => x.id),
  })

  function elegir(profundidad: number, item: DrillMenu2Item) {
    traza("clic en item", {
      profundidad,
      id: item.id,
      tieneSubmenu: item.submenu !== undefined,
      cuantosHijos: item.submenu?.length ?? 0,
      tieneContenido: item.contenido !== undefined,
      navegaA: item.to ?? null,
      caminoAntes: camino.join("/"),
    })
    // Hoja que navega: no hay nada que apilar, se cambia de pantalla.
    if (item.to !== undefined && item.submenu === undefined && item.contenido === undefined) {
      void navigate({ to: item.to, search: item.search } as NavigateOptions)
      return
    }
    // Corta todo lo que colgaba de este nivel: elegir otra cosa arriba invalida lo de abajo.
    setCamino((anterior) => [...anterior.slice(0, profundidad), item.id])
  }

  // Al aparecer algo nuevo (un nivel o el contenido), bajar hasta ahi y darle el foco. Solo
  // cuando el camino CAMBIA -- si dependiera del render, el scroll pelearia con el usuario
  // cada vez que el formulario inyectado se re-renderiza.
  useEffect(() => {
    const firma = camino.join("/")
    if (firma === caminoAnteriorRef.current) return
    caminoAnteriorRef.current = firma
    if (firma === "") return

    const destino = contenidoRef.current ?? bloqueRefs.current[camino.length]
    traza("efecto de scroll", {
      camino: firma,
      hayDivDeContenido: contenidoRef.current !== null,
      // Alto 0 = el contenido esta en el arbol pero no dibuja nada: el scroll baja y
      // rebota, que es el sintoma que se ve.
      altoDelContenido: contenidoRef.current?.getBoundingClientRect().height ?? null,
      destino: contenidoRef.current !== null ? "contenido" : `bloque ${camino.length}`,
    })
    if (destino === null || destino === undefined) return
    destino.scrollIntoView({ behavior: "smooth", block: "start" })
    // preventScroll: el scroll suave ya esta en curso; sin esto el foco lo corta de golpe.
    destino.focus({ preventScroll: true })
  }, [camino])

  return (
    <div className={cn("w-full space-y-4", className)}>
      {niveles.map((lista, profundidad) => (
        <div
          key={profundidad}
          ref={(el) => {
            bloqueRefs.current[profundidad] = el
          }}
          tabIndex={-1}
          // scroll-mt: la barra de arriba mide 3rem y taparia el bloque al centrarlo.
          className="scroll-mt-16 outline-none"
        >
          <p className="mb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {etiquetaNivel?.(profundidad) ?? `Paso ${profundidad + 1}`}
          </p>
          <ul className="flex flex-wrap items-start gap-x-5 gap-y-1">
            {lista.map((item) => {
              const elegido = camino[profundidad] === item.id
              const Icono = item.icon
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => elegir(profundidad, item)}
                    aria-current={elegido ? "true" : undefined}
                    className={cn(
                      "group flex items-center gap-2 rounded-md px-2 py-1 text-left text-sm transition-colors",
                      elegido
                        ? "bg-primary/10 text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 shrink-0 rounded-full transition-colors",
                        elegido ? "bg-primary" : "bg-muted-foreground/40 group-hover:bg-muted-foreground",
                      )}
                    />
                    {Icono !== undefined && <Icono className="size-3.5 shrink-0" />}
                    <span className={cn("font-medium", elegido && "text-primary")}>{item.label}</span>
                    {item.descripcion !== undefined && (
                      <span className="hidden text-xs text-muted-foreground xl:inline">· {item.descripcion}</span>
                    )}
                    {item.submenu !== undefined && <ChevronRightIcon className="size-3 shrink-0 opacity-50" />}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}

      {contenido !== undefined && (
        <div
          // key = el camino: cambiar de hoja REMONTA el contenido. Sin esto, dos hojas del
          // mismo tipo (el formulario de un ambiente y el de otro) comparten instancia y el
          // estado del anterior se arrastra al nuevo, que es justo lo que no se quiere
          // cuando alguien se equivoco de opcion y la corrige.
          key={camino.join("/")}
          ref={contenidoRef}
          tabIndex={-1}
          className="scroll-mt-16 outline-none"
        >
          <LimiteDeError donde={`hoja ${hoja?.id ?? "?"}`}>{contenido}</LimiteDeError>
        </div>
      )}
    </div>
  )
}
