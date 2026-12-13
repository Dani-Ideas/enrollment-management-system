import { CheckCircle2Icon, CircleIcon } from 'lucide-react'
import type { SolNImplantacionVOBODto } from '@/api/types'

// IMPL_VOBO: lo calcula el backend al guardar, aca solo se lee.
export function CampoVoBo({
  voBo,
}: {
  voBo: SolNImplantacionVOBODto | null
}) {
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
