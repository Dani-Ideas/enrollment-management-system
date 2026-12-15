# HomePage.tsx

Comentarios de `frontend/src/routes/HomePage.tsx`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).


### L7 (antes de) `const catalogosQuery = useQuery(CATALOGOS_INSCRIPCION_QUERY)`

```ts
  // Mismo catalogo/cache que usa useInscripcionForm (RootLayout.tsx ya lo precarga apenas
  // se entra al sitio) -- "ambientes" hace de "sucursal": varias sucursales comparten el
  // mismo catalogo CAT_AMBIENTE_INSCRIPCION, asi que "crear"/"actualizar" preguntan primero
  // en cual trabajar (un submenu por fila real del catalogo, nunca hardcodeado) antes de
  // entrar al formulario -- ver router.tsx (search.ambiente) y
  // useInscripcionForm.elegirAccion.
```

### L12 (antes de) `return { to: "/formulario-pago", search: { accion }, label, icon }`

```ts
      // Mientras el catalogo todavia no cargo (recien entrando al sitio, antes de que el
      // prefetch de RootLayout resuelva) -- entra directo, sin preguntar ambiente, para no
      // mostrar un submenu vacio.
```
