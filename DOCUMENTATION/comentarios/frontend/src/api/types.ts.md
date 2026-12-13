# types.ts

Comentarios de `frontend/src/api/types.ts`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).


### L1 (antes de) `(fin del archivo)`

```ts
// Dominio "solicitud/inscripcion" -- unico dominio de negocio del frontend
// (el dominio academico de estudiantes/materias/clases/matriculas se retiro
// del front, ver bitacora). Se llama "Inscripcion" (no "Solicitud") para no
// chocar con la tabla SOL_SOLICITUD, que es otra cosa y no se toco.
```

### L22 (antes de) `export interface InscripcionDTO {`

```ts
// Forma de SALIDA -- aplanada a texto (igual que el SELECT original), no trae
// objetos anidados. Espejo de InscripcionDto.java -- este endpoint (/inscripciones) queda
// SOLO para leer/editar lo creado antes del modelo de SOLICITUDES de mas abajo; las altas
// nuevas de cualquier nivel usan SolicitudDTO/RUTAS.solicitudes, no esto.
```

### L48 (antes de) `export interface TablasInscripcionDTO {`

```ts
// "Tablas genericas": los catalogos de arriba en un solo bundle -- espejo de
// TablasInscripcionDto.java del backend. Reemplaza los GET separados por uno.
```

### L57 (antes de) `export interface FormacionComplementariaDTO {`

```ts
// "Formaciones complementarias" ligadas 1:N a una Inscripcion por FK (inscripcionId) -- espejo de
// FormacionComplementariaDto.java. A diferencia de InscripcionDTO, aqui SI se expone el id crudo del
// FK (no hay nada que aplanar a texto: apunta de vuelta a la Inscripcion dueña, no a un
// catalogo con nombre legible).
```

### L63 (antes de) `export interface FormacionComplementariaRequestDTO {`

```ts
// Forma de ENTRADA -- espejo de FormacionComplementariaRequestDto.java. "id" identifica
// cual fila editar dentro de la lista compuesta (null = es nueva, se crea). La inscripcion
// duena la decide el backend (URL del PUT o la recien creada en el POST).
```

### L68 (antes de) `(fin del archivo)`

```ts
// --- Solicitudes (Primaria/Secundaria/Universidad unificadas) + checklist/pruebas/
// documento/aviso de versiones/VoBo -- espejo de los DTO nuevos del backend. Reemplaza al
// viejo modelo de firmas booleanas fijas por nivel (Diploma*DTO/InscripcionSecundaria*/
// InscripcionUniversidad*/CadenaDiplomas*, ya retirados) Y al modelo legacy de
// InscripcionConFormacionComplementaria*DTO/RUTAS.inscripciones -- "lista"/"actualizar"/
// "consultar" leen y escriben contra esto ahora, no contra la tabla INSCRIPCION vieja.
//
// SolicitudDTO unifica los 3 niveles: "etapa" distingue cual es.
```

### L69 (antes de) `export interface SolicitudDTO {`

```ts
// Espejo de SolNInscripcionDto.java.
```

### L86 (antes de) `export interface SolicitudRequestDTO {`

```ts
// Espejo de SolNInscripcionRequestDto.java -- "solicitudAnterior" null SOLO para la primera
// etapa (Primaria); el backend responde 409 si la relacion con "etapa" no es consistente.
```

### L102 (antes de) `export interface SolicitudConFormacionesDTO {`

```ts
// Espejo de SolNInscripcionConFormacionesDto.java -- forma de SALIDA de POST/PUT /solicitudes.
```

### L107 (antes de) `export interface SolicitudConFormacionesRequestDTO {`

```ts
// Espejo de SolNInscripcionConFormacionesRequestDto.java -- mismo criterio que
// InscripcionConFormacionComplementariaRequestDTO: formacionesComplementarias es opcional en
// el PUT (null/undefined = no tocar, una lista, aunque vacia, = la lista completa que debe
// quedar).
```

### L112 (antes de) `export interface ChecklistItemDTO {`

```ts
// Espejo de InscripcionChecklistDto.java.
```

### L125 (antes de) `export interface ChecklistItemRequestDTO {`

```ts
// Espejo de InscripcionChecklistRequestDto.java -- sin "solicitud" ni "etapa": la solicitud
// la fija la URL, la etapa se copia de la propia solicitud en el backend.
```

### L135 (antes de) `export interface PruebaDTO {`

```ts
// Espejo de InscripcionPruebaDto.java.
```

### L146 (antes de) `export interface PruebaRequestDTO {`

```ts
// Espejo de InscripcionPruebaRequestDto.java.
```

### L155 (antes de) `export interface DocumentoDTO {`

```ts
// Espejo de InscripcionDocumentoDto.java -- 1:1 con la solicitud.
```

### L162 (antes de) `export interface DocumentoRequestDTO {`

```ts
// Espejo de InscripcionDocumentoRequestDto.java -- PUT-upsert (ver RUTAS/guardarDocumento).
```

### L167 (antes de) `export interface AvisoVersionDTO {`

```ts
// Espejo de InscripcionAvisoVersionDto.java -- 1:1 con la solicitud.
```

### L177 (antes de) `export interface VoBoDTO {`

```ts
// Espejo de InscripcionVoBoDto.java -- sin RequestDTO: los 3 booleanos siempre los calcula
// el backend (InscripcionVoBoRecalculador), el front nunca los recalcula ni los manda.
```

### L184 (antes de) `export interface SolicitudConPanelesDTO {`

```ts
// Espejo de SolNInscripcionConPanelesDto.java -- forma de SALIDA de GET /solicitudes/{id}.
// documento/avisoVersiones/voBo son null si todavia no se llenaron (1:1 opcional).
```
