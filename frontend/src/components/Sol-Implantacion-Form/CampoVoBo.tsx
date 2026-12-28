import { CheckCircle2Icon, CircleIcon } from 'lucide-react'
import type { SolNImplantacionVOBODto } from '@/api/types'

// IMPL_VOBO: las tres banderas se FIRMAN, cada una en su panel, con el botón "Dar visto
// bueno" (CampoVistoBueno). Acá SOLO se leen: este paso es el resumen de las tres, no un
// cuarto lugar donde firmar.
//
// Antes las calculaba el backend desde las filas de cada panel; ese recalculador ya no
// existe. Lo que no cambió es que acá no hay nada que elegir a mano.
//
// ❗ Hubo un <select> de "Estado del Vo.Bo." (la revisión humana, MINIFORMEST id >= 400) que
//    era invención de la imitación: la tabla real es el id y estos tres booleanos, sin
//    columna de estado. Por eso el componente no recibe ni estadosQuery ni disabled: no
//    tiene ningún control. No reintroducirlo.
export function CampoVoBo({ voBo }: { voBo: SolNImplantacionVOBODto | null }) {
  if (voBo === null) {
    return (
      <p className="text-sm text-muted-foreground">
        Todavía no se guardó ningún panel de esta solicitud.
      </p>
    )
  }

  const filas: { etiqueta: string; completo: boolean }[] = [
    { etiqueta: 'Checklist', completo: voBo.checklist },
    { etiqueta: 'Pruebas', completo: voBo.pruebas },
    { etiqueta: 'Documentación', completo: voBo.documentacion },
  ]

  return (
    <ul className="space-y-1.5 text-sm">
      {filas.map((fila) => (
        <li key={fila.etiqueta} className="flex items-center gap-2">
          {fila.completo ? (
            <CheckCircle2Icon className="size-4 text-primary" />
          ) : (
            <CircleIcon className="size-4 text-muted-foreground" />
          )}
          {fila.etiqueta}
        </li>
      ))}
    </ul>
  )
}
