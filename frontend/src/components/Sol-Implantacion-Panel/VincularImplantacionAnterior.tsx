import { useState } from "react"
import { LinkIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { NativeSelect } from "@/components/ui/native-select"
import { toast } from "@/components/ui/toast"
import type { PanelImplantacionApi } from "./usePanelImplantacion"

// 📊 PANEL/TABLERO -- ARCHIVO COMPLETO: el caso "esta solicitud no tiene anterior".
//
// FICTICIO de la cintura para abajo: el desplegable se llena con las solicitudes REALES
// que el panel ya tiene cargadas (nada inventado), pero confirmar no guarda nada -- hoy no
// hay PUT que mande solicitudAnteriorId. Queda en la consola.
//
// El backend YA acepta el campo (solicitudAnterior es una autorreferencia opcional y lo
// unico que valida es que el id exista), asi que el dia que haya endpoint esto es cambiar
// el console.log por la llamada.
export function VincularImplantacionAnterior({ panel }: { panel: PanelImplantacionApi }) {
  const [elegida, setElegida] = useState("")
  const actual = panel.actual

  // Todas menos ella misma: una solicitud no puede ser su propia anterior.
  const candidatas = (panel.solicitudesQuery.data ?? []).filter(
    (s) => s.idImplantacion !== actual?.idImplantacion,
  )

  function vincular() {
    const id = Number(elegida)
    if (!Number.isInteger(id) || id <= 0 || actual === null) return
    // TODO(backend): PUT /api/solicitudes/{id} con solicitudAnteriorId en el cuerpo.
    console.log("[vínculo simulado] PUT /api/solicitudes/" + actual.idImplantacion, {
      solicitudAnteriorId: id,
    })
    toast.add({
      type: "info",
      title: `Se vincularía con la solicitud #${id}`,
      description: "Todavía no hay endpoint para guardarlo: el vínculo quedó en la consola.",
    })
  }

  return (
    <Card className="gap-3 px-4">
      <h3 className="flex items-center gap-1.5 text-sm font-semibold">
        <LinkIcon className="size-4" />
        Sin solicitud anterior
      </h3>
      <p className="text-xs text-muted-foreground">
        Esta solicitud no apunta a ninguna anterior, así que no hay con qué comparar. Elegí
        una para relacionarlas y ver los cambios entre las dos.
      </p>

      <Field>
        <FieldLabel htmlFor="vincular-anterior">Solicitud anterior</FieldLabel>
        <NativeSelect
          id="vincular-anterior"
          value={elegida}
          onChange={(e) => setElegida(e.target.value)}
          disabled={candidatas.length === 0}
        >
          <option value="">
            {candidatas.length === 0 ? "No hay otras solicitudes" : "Elegí una…"}
          </option>
          {candidatas.map((s) => (
            <option key={s.idImplantacion} value={s.idImplantacion}>
              #{s.idImplantacion} · {s.proyecto} {s.version}
            </option>
          ))}
        </NativeSelect>
      </Field>

      <Button variant="outline" onClick={vincular} disabled={elegida === ""} className="w-fit">
        <LinkIcon />
        Relacionar
      </Button>
    </Card>
  )
}
