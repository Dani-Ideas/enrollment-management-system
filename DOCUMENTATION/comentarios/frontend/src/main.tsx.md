# main.tsx

Comentarios de `frontend/src/main.tsx`. Cada bloque dice en que linea del archivo
**ya pelado** iria, y con que linea de codigo arranca ahi (el ancla sirve cuando
los numeros se corren).


### L12 (antes de) `<QueryClientProvider client={queryClient}>`

```ts
    {/* QueryClientProvider sigue envolviendo todo, igual que antes de agregar routing --
        asi cualquier pagina (Home/Productos/Facturas) puede usar useQuery. */}
```

### L13 (antes de) `<RouterProvider router={router} />`

```ts
      {/* Antes aqui iba <App/> directo. Ahora <RouterProvider> es el que decide que
          mostrar, leyendo la URL actual y consultando el "mapa" armado en router.tsx. */}
```
