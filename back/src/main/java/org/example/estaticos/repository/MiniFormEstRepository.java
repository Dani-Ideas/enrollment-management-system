package org.example.estaticos.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Repository;
import org.example.estaticos.model.MiniFormEstEty;

// Sin busqueda por nombre a proposito. SOL_R_IMPLANTACION_DOCUMENTO.ID_ESTADO ya existe, pero
// el texto de la columna Estado del Word lo resuelve el FRONT, que tiene los siete catalogos
// cacheados (CATALOGOS_GENERALES_QUERY, staleTime 'static', prefetch en RootLayout) y manda el
// idEstado ya resuelto. Hacer que el back lo resolviera de nuevo seria consultar la base para
// averiguar algo que el cliente ya sabe.
@Repository
public interface MiniFormEstRepository extends CrudRepository<MiniFormEstEty, Long> {
}
