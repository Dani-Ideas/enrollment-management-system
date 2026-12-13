import { useState } from "react"
import { BellIcon, MailIcon } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { BadgeCiclo } from "@/components/Sol-Implantacion-Panel/BadgeCiclo"
import { DialogoCorreos } from "@/components/correos/DialogoCorreos"
import { correosDeCreacion, correosDeVoBo, type CorreoPropuesto } from "@/components/correos/correos"
import { useRecordatorios, textoPlazo, type Recordatorio } from "@/components/inicio/useRecordatorios"
import { usePerfil } from "@/components/perfil/contextoPerfil"

// 🧪 EJEMPLO -- ARCHIVO COMPLETO: la unica pantalla que consume ⏰ RECORDATORIOS y 📧 CORREOS.
//
// Por que existe: las tres features de la rama UiV2Fiction (👤 perfiles, ⏰ recordatorios y
// 📧 correos simulados) entraron en el merge con UiV2, pero las pantallas que las usaban
// (routes/HomePage.tsx y routes/inscripciones/FormularioInscripciones.tsx) las borro UiV2
// en el renombrado a *implantacion*. Quedaron compilando y sin un solo consumidor, o sea
// codigo muerto que el proximo que pase borra "porque no se usa".
//
// Esta pagina es el EJEMPLO de uso de las tres. No es parte del flujo de produccion: es la
// referencia de como se llaman y que esperan. Cuando el correo se cablee de verdad en el
// wizard (Sol-Implantacion-Form) esta pantalla se puede borrar.
//
// El perfil activo sale de usePerfil(), que lo provee <PerfilProvider> en RootLayout.

export function EjemploRecordatoriosCorreos() {
  const { perfil } = usePerfil()
  const { solicitudesQuery, recordatorios, vencidos, estaSemana, proximos, completos } = useRecordatorios()

  // La propuesta de correos que esta abierta en el dialogo. null = cerrado. Se guarda la
  // propuesta YA ARMADA y no la solicitud, porque el dialogo solo sabe de CorreoPropuesto.
  const [propuesta, setPropuesta] = useState<{ titulo: string; correos: CorreoPropuesto[] } | null>(null)

  function proponerAlta(r: Recordatorio) {
    setPropuesta({
      titulo: `Correos del alta — solicitud #${r.id}`,
      correos: correosDeCreacion(r.solicitud, perfil),
    })
  }

  function proponerVoBo(r: Recordatorio) {
    setPropuesta({
      titulo: `Correos del Vo.Bo. — solicitud #${r.id}`,
      correos: correosDeVoBo(r.solicitud, perfil),
    })
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Ejemplo: recordatorios y correos</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Pantalla de referencia de las tres features que vinieron de UiV2Fiction. El envío de correos es
          simulado: no sale ninguna petición a la red.
        </p>
      </div>

      {/* ⏰ RECORDATORIOS: los cuatro contadores que devuelve el hook. */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { etiqueta: "Vencidas", valor: vencidos, tono: "conflicto" as const },
          { etiqueta: "Esta semana", valor: estaSemana, tono: "revision" as const },
          { etiqueta: "Próximas", valor: proximos, tono: "borrador" as const },
          { etiqueta: "Implantadas", valor: completos, tono: "aprobado" as const },
        ].map((ficha) => (
          <Card key={ficha.etiqueta}>
            <CardContent className="pt-6">
              <BadgeCiclo tono={ficha.tono}>{ficha.etiqueta}</BadgeCiclo>
              <p className="mt-2 text-3xl font-semibold tabular-nums">{ficha.valor}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BellIcon className="size-4" />
            Solicitudes por plazo
          </CardTitle>
          <CardDescription>
            Ordenadas por urgencia: vencidas primero, implantadas al final. El plazo es la fecha de
            implantación planeada.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {solicitudesQuery.isPending ? (
            <div className="flex items-center gap-2 py-6 text-sm">
              <Spinner className="size-4" />
              Cargando solicitudes…
            </div>
          ) : solicitudesQuery.isError ? (
            <p className="text-destructive py-6 text-sm">No se pudo cargar la lista de solicitudes.</p>
          ) : recordatorios.length === 0 ? (
            <p className="text-muted-foreground py-6 text-sm">No hay solicitudes registradas todavía.</p>
          ) : (
            <ul className="divide-y">
              {recordatorios.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      #{r.id} · {r.proyecto} <span className="text-muted-foreground">({r.version})</span>
                    </p>
                    <p className="text-muted-foreground truncate text-xs">
                      {r.sistema} · {r.ambiente}
                    </p>
                  </div>
                  <BadgeCiclo tono={r.tono}>{textoPlazo(r)}</BadgeCiclo>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => proponerAlta(r)}>
                      <MailIcon className="size-4" />
                      Alta
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => proponerVoBo(r)}>
                      <MailIcon className="size-4" />
                      Vo.Bo.
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* 📧 CORREOS: el dialogo se monta solo cuando hay propuesta, asi no hay que
          inventarle una solicitud vacia para el estado cerrado. */}
      {propuesta !== null && (
        <DialogoCorreos
          abierto
          onAbiertoChange={(abierto) => {
            if (!abierto) setPropuesta(null)
          }}
          titulo={propuesta.titulo}
          correos={propuesta.correos}
        />
      )}
    </div>
  )
}
