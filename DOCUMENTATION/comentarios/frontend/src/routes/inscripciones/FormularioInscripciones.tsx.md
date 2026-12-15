# FormularioInscripciones.tsx

Comentarios de `frontend/src/routes/inscripciones/FormularioInscripciones.tsx`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).

> En el codigo quedaron 15 marcas de traspaso (`◽` `📌` `🔳` `⭐`): esas NO se movieron.

### L41 (antes de) `function TransformacionPaso({`

```ts
// "Fantasma" que se pisa con el rect real del Card del formulario y, un frame despues, con
// el rect real de la fila nueva del Resumen -- la transicion CSS (transition-all) interpola
// posicion/tamaño entre esos dos rects. onTransitionEnd desmonta el fantasma -- para entonces
// la fila real del Resumen ya esta ahi debajo, la ilusion queda completa.
```

### L68 (antes de) `function PieNivel({`

```ts
// Pie de un paso de datos en "actualizar"/"consultar": a donde se va desde aca.
//
// Con paneles, el paso que sigue es el de los paneles de ESTE mismo nivel, que siempre
// existe: alcanza un "Siguiente". Sin paneles (ver llevaPaneles en useInscripcionForm) el
// que sigue es el NIVEL siguiente, que puede no estar encadenado -- y entonces este paso es
// el final del recorrido, asi que en lugar de "Siguiente" va la salida. Los children son los
// botones propios del paso (ej. "Guardar cambios"), que van en la misma fila.
```

### L105 (antes de) `const wizard = useInscripcionForm(formularioPagoRoute.useSearch())`

```ts
  // "?accion=...&ambiente=..." -- la ruta ya los valido (ver router.tsx) y el hook los
  // consume: elige la accion una sola vez y precarga el ambiente (crear) o su filtro
  // (actualizar). Aca no queda nada mas que pasarlos.
```

### L109 (antes de) `// ◽ RESUMEN: todo este grupo.`

```ts
    // Layout: escritorio vs. columna angosta, el panel colapsable del Resumen, y los 2 refs
    // + el rect del "fantasma" que anima cada paso completado hacia su fila del Resumen.
```

### L124 (antes de) `llevaPaneles,`

```ts
    // El flujo: cuantos pasos hay y en que posicion cae cada uno -- depende del ambiente.
```

### L127 (antes de) `setApi,`

```ts
    // Ni desbloquearHasta ni el api de Embla se usan directo desde el JSX: todo avance pasa
    // por continuarCadena(indice), que hace las dos cosas.
```

### L255 (antes de) `<CarouselItem className="overflow-y-auto">`

```ts
            {/* --- Primer paso: "lista" / "datos-primaria" (crear) / "elegir-solicitud" --- */}
```

### L260 (antes de) `<CampoSelect`

```ts
                  {/* Un solo modo a la vez -- CampoSelect decide si se ve "por número" o
                      "por categoría" (toggle interno), nunca los dos juntos. */}
```

### L292 (antes de) `(fin del archivo)`

```ts
              {/* Selector compartido por "actualizar" y "consultar" -- misma lista, mismo
                  CampoSelect/CampoVistaDetalle (ver useSolicitudes en useInscripcionForm);
                  lo que se hace DESPUES de elegir una fila es lo que distingue a cada accion
                  (editar campos vs. recorrer la cadena de solo lectura). */}
```

### L336 (antes de) `{clonarAbierto ? (`

```ts
                  {/* "Prototype" -- clona los campos de otra Primaria ya existente a este
                      formulario ANTES de crear nada; la base de datos no se entera, es
                      puro front (ver clonarDesde en useInscripcionForm). */}
```

### L401 (antes de) `<CarouselItem className="overflow-y-auto">`

```ts
            {/* --- "confirmar-creacion" (crear) / "datos-primaria" (actualizar/consultar) --- */}
```

### L424 (antes de) `<div className="flex flex-wrap gap-2">`

```ts
                      {/* La cadena (checklist/pruebas/documentación en adelante) es
                          OPCIONAL -- el usuario puede seguir ahora o irse y crear otra
                          solicitud. */}
```

### L555 (antes de) `{/* 📌 PASOS DINAMICOS: este paso solo existe en el ambiente principal. */}`

```ts
            {/* --- "paneles-primaria": checklist/pruebas/documentación/aviso de versiones.
                Este paso SOLO existe en el ambiente principal -- en cualquier otro, una
                inscripción es nada más sus datos y el flujo no lo monta (ver llevaPaneles en
                useInscripcionForm y pasosDe en types.ts), por eso los índices de los pasos que
                siguen se corren y hay que preguntarlos con pasoDe/trasPaso. No hay un paso de
                Confirmación aparte por nivel: el VoBo que devuelve el servidor y los botones de
                la cadena viven en este mismo paso, debajo de los paneles. --- */}
```

### L583 (antes de) `{voBoPrimaria !== null && <ResumenVoBo voBo={voBoPrimaria} />}`

```ts
                    {/* El VoBo lo calcula el servidor al guardar los paneles: antes de
                        "Finalizar y enviar" no hay nada que mostrar todavia. */}
```

### L694 (antes de) `<CarouselItem className="overflow-y-auto">`

```ts
            {/* --- "datos-secundaria" --- */}
```

### L806 (antes de) `{/* 📌 PASOS DINAMICOS: este paso solo existe en el ambiente principal. */}`

```ts
            {/* --- "paneles-secundaria": checklist/pruebas/documentación/aviso de versiones.
                Este paso SOLO existe en el ambiente principal -- en cualquier otro, una
                inscripción es nada más sus datos y el flujo no lo monta (ver llevaPaneles en
                useInscripcionForm y pasosDe en types.ts), por eso los índices de los pasos que
                siguen se corren y hay que preguntarlos con pasoDe/trasPaso. No hay un paso de
                Confirmación aparte por nivel: el VoBo que devuelve el servidor y los botones de
                la cadena viven en este mismo paso, debajo de los paneles. --- */}
```

### L830 (antes de) `{voBoSecundaria !== null && <ResumenVoBo voBo={voBoSecundaria} />}`

```ts
                    {/* El VoBo lo calcula el servidor al guardar los paneles: antes de
                        "Finalizar y enviar" no hay nada que mostrar todavia. */}
```

### L941 (antes de) `<CarouselItem className="overflow-y-auto">`

```ts
            {/* --- "datos-universidad" --- */}
```

### L1049 (antes de) `{/* 📌 PASOS DINAMICOS: este paso solo existe en el ambiente principal. */}`

```ts
            {/* --- "paneles-universidad": checklist/pruebas/documentación/aviso de versiones.
                Este paso SOLO existe en el ambiente principal -- en cualquier otro, una
                inscripción es nada más sus datos y el flujo no lo monta (ver llevaPaneles en
                useInscripcionForm y pasosDe en types.ts), por eso los índices de los pasos que
                siguen se corren y hay que preguntarlos con pasoDe/trasPaso. No hay un paso de
                Confirmación aparte por nivel: el VoBo que devuelve el servidor y los botones de
                la cadena viven en este mismo paso, debajo de los paneles. --- */}
```

### L1073 (antes de) `{voBoUniversidad !== null && <ResumenVoBo voBo={voBoUniversidad} />}`

```ts
                    {/* El VoBo lo calcula el servidor al guardar los paneles: antes de
                        "Finalizar y enviar" no hay nada que mostrar todavia. */}
```

### L1170 (antes de) `<CarouselItem className="overflow-y-auto">`

```ts
            {/* --- "confirmar-cadena": resultado de "Finalizar y enviar" (SOLO "crear") -- unico
                lugar que lo muestra, sin importar desde que paso se haya disparado (ver
                cadenaMutation.onSuccess en useInscripcionForm). "actualizar"/"consultar" no usan
                este slide: terminan en el ultimo paso del nivel universidad. --- */}
```

### L1214 (antes de) `<div className="h-(--alto-wizard-escritorio)">`

```ts
        // ResizablePanelGroup fuerza height:100% por INLINE style (pisa cualquier clase que
        // se le ponga a el mismo) -- la altura real hay que darsela al padre, no al grupo.
```

### L1223 (antes de) `onResize={(tamano) => setResumenColapsado(tamano.inPixels <= 0)}`

```ts
              // El tamaño llega por parametro -- no se le pregunta al handle imperativo
              // (isCollapsed() tira excepcion si el panel todavia/ya no esta registrado,
              // ver alternarResumen en useInscripcionForm). collapsedSize es "0px", asi que
              // "0 pixeles" ES colapsado.
```

### L1230 (antes de) `<ResizablePanelGroup orientation="vertical">`

```ts
              {/* Division encabezado/formulario fija -- a diferencia de la de arriba, esta
                  NO se arrastra (handle disabled, sin grip): el encabezado es un titulo, no
                  tiene sentido redimensionarlo. */}
```
