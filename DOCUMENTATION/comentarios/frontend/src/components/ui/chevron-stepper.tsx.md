# chevron-stepper.tsx

Comentarios de `frontend/src/components/ui/chevron-stepper.tsx`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).


### L5 (antes de) `(fin del archivo)`

```ts
// Indicador de pasos en forma de chevron, pegados unos a otros (mismo clip-path que el
// ejemplo original de ReUI). Unica dependencia de npm aparte de React: Spinner (para
// pasoEnCurso) -- sin eso, portable a cualquier proyecto React + Tailwind copiando este
// solo archivo.
//
// Por defecto usa los tokens de color estandar de shadcn/ui (--primary, --primary-foreground,
// --input, --border, --card, --radius-sm) -- si tu proyecto ya usa shadcn/ui, funciona sin
// tocar nada. Si no (o si quieres otros colores), pasa `colors` con cualquier valor CSS
// valido (nombre, hex, oklch(), var(--lo-que-sea)...) -- no tienen que ser clases de
// Tailwind, por eso quedan configurables de verdad en tiempo de ejecucion.
```

### L6 (antes de) `function cn(...clases: Array<string | false | null | undefined>): string {`

```ts
// Concat de clases sin dependencias (no deduplica clases en conflicto, como si haria
// tailwind-merge -- aca nunca se pasan dos valores para la misma propiedad).
```

### L13 (antes de) `active?: string`

```ts
  /** Fondo del paso activo. Default: "var(--primary)" */
```

### L14 (antes de) `activeText?: string`

```ts
  /** Texto del paso activo. Default: "var(--primary-foreground)" */
```

### L15 (antes de) `base?: string`

```ts
  /** Color base para completado/pendiente/hover -- cada uno usa una opacidad distinta
   *  sobre este mismo color (40/50/60%), igual que el diseño original. Default: "var(--input)" */
```

### L19 (antes de) `steps: string[]`

```ts
  /** Titulo de cada paso, en orden. El largo del array define cuantos pasos hay. */
```

### L20 (antes de) `current: number`

```ts
  /** Indice (0-based) del paso actual. */
```

### L21 (antes de) `maxStep?: number`

```ts
  /** Indice (0-based) del paso mas lejano ya desbloqueado -- por defecto, "current" (ningun paso bloqueado por delante). */
```

### L22 (antes de) `onStepChange: (indice: number) => void`

```ts
  /** Se llama con el indice (0-based) del paso clickeado/enfocado+Enter -- nunca con un indice bloqueado. */
```

### L23 (antes de) `colors?: ChevronStepperColors`

```ts
  /** Cualquier campo que omitas usa su default (ver ChevronStepperColors). */
```

### L24 (antes de) `palette?: string[]`

```ts
  /** Un color por paso (cualquier valor CSS valido), para pintar cada chevron distinto --
   *  si hay menos colores que pasos, se repiten en ciclo (indice % palette.length). Tiñe
   *  pendiente/completado; el paso ACTIVO sigue usando "colors.active" siempre, para que
   *  nunca sea ambiguo cual es el actual. */
```

### L25 (antes de) `pasoEnCurso?: number | null`

```ts
  /** Indice del paso que esta esperando una confirmacion del backend -- en vez de su
   *  numero, ese paso muestra un Spinner. Pensado para una espera LARGA (una peticion que
   *  junta varios pasos, ver CadenaDiplomasServiceImpl), no para transiciones instantaneas. */
```

### L26 (antes de) `bloqueadoGlobalmente?: boolean`

```ts
  /** Bloquea TODOS los pasos (incluso los ya desbloqueados por maxStep) -- usado junto con
   *  pasoEnCurso: mientras se espera esa confirmacion, no se puede navegar a NINGUN lado,
   *  ni siquiera para atras. */
```

### L27 (antes de) `className?: string`

```ts
  /** Clase extra para el contenedor raiz (ej. "mb-4"). */
```

### L44 (antes de) `const limiteAnteriorRef = useRef(limite)`

```ts
  // Cuando "limite" sube (un paso nuevo se desbloquea), ese boton pulsa -- crece y vuelve a
  // su tamaño original -- para que se note el desbloqueo. limiteAnteriorRef arranca en el
  // valor inicial de "limite" a proposito: asi el primer render (nada se desbloqueo todavia,
  // solo se montó el componente) nunca dispara el pulso.
```

### L57 (antes de) `const vars = {`

```ts
  // Variables CSS, no clases de Tailwind -- por eso se pueden configurar de verdad en
  // runtime (un valor que solo existe como prop en tiempo de ejecucion jamas generaria CSS
  // si lo armaramos como clase de Tailwind).
```

### L63 (antes de) `function alPresionarTecla(evento: React.KeyboardEvent<HTMLButtonElement>, indice: number) {`

```ts
  // Flechas izq/der mueven el foco entre pasos (role="tab" lo espera) -- Home/End van al
  // primero/ultimo. Solo mueve el foco, nunca selecciona ni salta bloqueos.
```

### L82 (antes de) `<style>{'`

```ts
      {/* Keyframe del pulso de desbloqueo -- inline (no un .css aparte) para que este
          archivo siga siendo copiable solo, sin depender de nada mas del proyecto. */}
```

### L116 (antes de) `"relative isolate bg-background after:absolute after:inset-0 after:-z-10 after:rounded-[inherit] -ms-3.5 rounded-none",`

```ts
                  // Chevron: flecha de 16px al final, muesca de 16px al inicio, solapando
                  // el anterior 14px.
```

### L117 (antes de) `indice === pasoRecienDesbloqueado &&`

```ts
                  // Pulso de desbloqueo: crece y vuelve a su tamaño original -- z-20 mientras
                  // dura para que no quede tapado por el chevron siguiente al agrandarse.
```

### L124 (antes de) `"focus-visible:outline-none",`

```ts
                  // Layout + colores -- "bg-(--var)" es la sintaxis de Tailwind v4 para
                  // "bg-[var(--var)]": la clase es ESTATICA (Tailwind la ve en el codigo
                  // fuente, la genera sin problema), el VALOR real lo resuelve el navegador
                  // leyendo la variable CSS que "vars" puso en el contenedor raiz.
```
