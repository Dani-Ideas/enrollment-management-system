# client.ts

Comentarios de `frontend/src/api/client.ts`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).


### L23 (antes de) `const API_BASE = "/SistemaMatriculas/api";`

```ts
// Ruta relativa: en `npm run dev` la resuelve el proxy de vite.config.ts hacia GlassFish;
// en produccion, el frontend vive dentro del mismo WAR, asi que resuelve al mismo origen.
```

### L25 (antes de) `const axiosClient = axios.create({`

```ts
// UN SOLO cliente de axios para TODO este archivo, sin excepcion -- antes solo lo usaba
// fetchTablasInscripcion() y el resto seguia con fetch()/RequestInit; ahora todas las
// funciones de abajo pasan por request(), que a su vez pasa por este cliente.
```

### L30 (antes de) `const RUTAS = {`

```ts
// UNICA fuente de verdad de los paths que usa este archivo -- cada funcion de abajo
// referencia una de estas constantes, nunca un string suelto escrito dos veces. Evita que
// el mismo path quede tipeado en mas de un lugar y se desincronice por un typo.
```

### L40 (antes de) `if (import.meta.env.DEV) {`

```ts
// Chequeo SOLO en desarrollo: el backend expone que paths estan REALMENTE registrados
// (ApplicationConfig.listEndpoints(), via GET /endpoints -- ver EndpointsController.java).
// Al cargar este modulo se compara contra RUTAS de arriba y se avisa por consola si algo
// que este archivo usa ya no esta activo en el backend (ej. alguien comento la entrada en
// ApplicationConfig.REGISTRO_ACTIVO y se le olvido avisar al frontend) -- en vez de
// descubrirlo con un 404 crudo en producción. Nunca bloquea nada: si /endpoints no
// responde (backend caido, etc.) se ignora en silencio, un chequeo de desarrollo no debe
// tumbar la app.
```
