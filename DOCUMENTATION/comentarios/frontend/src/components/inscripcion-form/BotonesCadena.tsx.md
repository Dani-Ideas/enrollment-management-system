# BotonesCadena.tsx

Comentarios de `frontend/src/components/inscripcion-form/BotonesCadena.tsx`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).

> En el codigo quedaron 2 marcas de traspaso (`◽` `📌` `🔳` `⭐`): esas NO se movieron.

### L8 (antes de) `export function BotonesCadena({`

```ts
// Fila de botones de la cadena -- "Finalizar y enviar" dispara la secuencia de peticiones
// con todo lo llenado hasta "hastaPaso" (puede ser parcial: el usuario no esta obligado a
// seguir toda la cadena). "Continuar" (si hay un siguiente nivel) solo avanza local, sin
// mandar nada. Ya no hay pasos de Confirmacion por nivel: esta fila va al pie del paso de
// cada nivel de "crear" (2/3/4/5/6). "deshabilitado" es para los pasos de datos, donde
// todavia no se puede ni enviar ni avanzar porque falta llenar campos obligatorios.
```
