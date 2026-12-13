# PasosNavegacion.tsx

Comentarios de `frontend/src/components/inscripcion-form/PasosNavegacion.tsx`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).

> En el codigo quedaron 1 marcas de traspaso (`◽` `📌` `🔳`): esas NO se movieron.

### L6 (antes de) `export function PasosNavegacion({`

```ts
// Indicador de pasos (arriba del Carousel) -- clickeable solo hasta "maxStep" (el paso mas
// lejano ya desbloqueado). Idéntico entre FormularioPagoPage.tanstack.tsx e
// InscripcionWizard.tanstack.tsx, salvo que este ultimo tiene un paso mas ("lista").
//
// El chevron en si (ChevronStepper) no sabe nada de "inscripciones" -- este componente solo
// traduce accion/current/maxStep/onIrAPaso (el vocabulario de este wizard) a steps/current/
// maxStep/onStepChange (el vocabulario generico del Stepper).
```

### L16 (antes de) `conPaneles: boolean`

```ts
  // Si el ambiente de la inscripcion lleva los pasos de checklist/pruebas/documentacion --
  // cambia CUANTOS pasos tiene el flujo, no solo sus etiquetas (ver pasosDe en types.ts).
```

### L20 (antes de) `pasoEnCurso?: number | null`

```ts
  // Mientras se espera la confirmacion del back de la cadena completa (ver
  // useInscripcionForm.cadenaDiplomasMutation): ese paso muestra un Spinner y NADA es
  // clickeable hasta que resuelva.
```
