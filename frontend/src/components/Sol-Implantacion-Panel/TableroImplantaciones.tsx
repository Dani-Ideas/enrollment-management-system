import { useState } from "react"
import { Link, useSearch } from "@tanstack/react-router"

import { useQuery } from "@tanstack/react-query"
import { ChevronRightIcon, SearchIcon } from "lucide-react"
import { cn } from "cn"
import { CATALOGOS_GENERALES_QUERY, fetchImplantaciones } from "@/api/client"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { BadgeCiclo } from "./BadgeCiclo"
import { tonoDeEstado } from "./ciclo"

// 📊 PANEL/TABLERO -- ARCHIVO COMPLETO: el tablero de TODAS las solicitudes, con filtros.

function Tile({ etiqueta, valor, acento = false }: { etiqueta: string; valor: number; acento?: boolean }) {
  return (
    <div className={cn("rounded-lg border p-3", acento ? "border-primary/30 bg-primary/5" : "bg-muted/30")}>
      <p className="text-xs text-muted-foreground">{etiqueta}</p>
      <p className="text-xl font-semibold tracking-titulo">{valor}</p>
    </div>
  )
}

// Tablero de TODAS las solicitudes: las fichas de arriba y la lista filtrable de abajo.
// Comparte la queryKey ["solicitudes"] con el wizard y con el panel, asi que moverse entre
// las tres pantallas no vuelve a pedir la lista.
export function TableroImplantaciones() {
  const catalogosQuery = useQuery(CATALOGOS_GENERALES_QUERY)
  const solicitudesQuery = useQuery({
    queryKey: ["solicitudes"],
    queryFn: fetchImplantaciones,
    staleTime: 10 * 1000,
  })

  // El buscador de la barra superior deja el texto en la URL; "q" es su valor inicial.
  // "sel" es la solicitud abierta: la fila elegida se resalta y el panel lo inyecta
  // TableroConPanel (menuSolicitudes.tsx) debajo de este tablero.
  const { q, sel } = useSearch({ strict: false }) as { q?: string; sel?: number }
  const [texto, setTexto] = useState(q ?? "")
  // Los filtros guardan el ID, no el nombre: el DTO trae los catalogos anidados, asi que
  // comparar por texto obliga a bajar dos niveles y se rompe en cuanto alguien renombra
  // un estado en la base.
  const [estado, setEstado] = useState("")
  const [ambiente, setAmbiente] = useState("")

  const todas = solicitudesQuery.data ?? []
  const busqueda = texto.trim().toLowerCase()
  const visibles = todas.filter(
    (s) =>
      (estado === "" || s.estado.idEstado === Number(estado)) &&
      (ambiente === "" || s.ambiente.id === Number(ambiente)) &&
      (busqueda === "" ||
        s.proyecto.toLowerCase().includes(busqueda) ||
        s.version.toLowerCase().includes(busqueda) ||
        String(s.idImplantacion) === busqueda),
  )

  return (
    <div className="space-y-3">
      <div className="sm:max-w-xs">
        <Tile etiqueta="Solicitudes" valor={todas.length} acento />
      </div>

      <Card className="gap-3 px-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Solicitudes registradas</h3>
          <span className="text-xs text-muted-foreground">
            {visibles.length} de {todas.length}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          <div className="relative">
            <SearchIcon className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Proyecto, versión o id…"
              className="pl-8"
            />
          </div>
          <NativeSelect value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Todos los estados</option>
            {catalogosQuery.data?.lstCatEstado.map((e) => (
              <option key={e.idEstado} value={e.idEstado}>
                {e.estado}
              </option>
            ))}
          </NativeSelect>
          <NativeSelect value={ambiente} onChange={(e) => setAmbiente(e.target.value)}>
            <option value="">Todos los ambientes</option>
            {catalogosQuery.data?.lstCatAmbiente.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nombre}
              </option>
            ))}
          </NativeSelect>
        </div>

        {solicitudesQuery.isLoading && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Spinner /> Cargando solicitudes…
          </p>
        )}

        {!solicitudesQuery.isLoading && visibles.length === 0 && (
          <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            {todas.length === 0
              ? "Todavía no hay solicitudes registradas."
              : "Ninguna solicitud coincide con esos filtros."}
          </p>
        )}

        <ul className="divide-y rounded-lg border">
          {visibles.map((s) => (
            <li key={s.idImplantacion}>
              {/* Abrir una solicitud NO cambia de pantalla: deja ?sel= en la URL y el panel
                  aparece ABAJO, como toda hoja de este menu. Sigue siendo un <Link> real, asi
                  que ctrl+clic, "abrir en pestaña nueva" y el boton atras funcionan. El
                  updater conserva el ?q= del buscador de arriba en vez de pisarlo.
                  La ruta /solicitud/$id sigue viva para entrar directo por URL. */}
              <Link
                to="/solicitudes"
                search={(anterior) => ({ ...anterior, sel: s.idImplantacion })}
                className={cn(
                  "flex items-center gap-3 p-3 transition-colors hover:bg-muted/50",
                  sel === s.idImplantacion && "bg-primary/5",
                )}
              >
                <span className="w-12 shrink-0 text-xs font-medium text-muted-foreground">
                  #{s.idImplantacion}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{s.proyecto}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {s.version} · {s.sistema.nombre} · {s.ambiente.nombre}
                  </p>
                </div>
                <BadgeCiclo tono={tonoDeEstado(s.estado.estado)}>{s.estado.estado}</BadgeCiclo>
                <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
