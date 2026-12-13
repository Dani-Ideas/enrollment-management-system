import { Component, type ErrorInfo, type ReactNode } from 'react'

// 🛟 LIMITE DE ERROR. Sin uno, un error de render en el bloque que inyecta DrillMenu2 se
// lleva puesto el arbol entero y la pantalla queda en blanco (o el bloque desaparece) sin
// decir nada: justo el sintoma de "aparece un instante y se va".
//
// Es una clase porque React no tiene equivalente en hooks: componentDidCatch solo existe
// en componentes de clase.
export class LimiteDeError extends Component<
  { children: ReactNode; donde: string },
  { error: Error | null }
> {
  constructor(props: { children: ReactNode; donde: string }) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error: Error): { error: Error } {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // El stack de componentes dice QUE componente reviento, que es lo que no se ve en el
    // mensaje pelado.
    console.error(`💥 [${this.props.donde}] error de render`, error, info.componentStack)
  }

  render(): ReactNode {
    const { error } = this.state
    if (error === null) return this.props.children

    return (
      <div className="space-y-2 rounded-lg border border-destructive/40 bg-destructive/5 p-4">
        <p className="text-sm font-semibold text-destructive">
          Se rompió al dibujar «{this.props.donde}»
        </p>
        <p className="text-sm">{error.message}</p>
        <pre className="max-h-64 overflow-auto rounded bg-muted p-2 text-xs whitespace-pre-wrap">
          {error.stack}
        </pre>
      </div>
    )
  }
}
