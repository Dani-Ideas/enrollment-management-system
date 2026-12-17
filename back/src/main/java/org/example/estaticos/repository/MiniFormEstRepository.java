package org.example.estaticos.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Repository;
import org.example.estaticos.model.MiniFormEstEty;

// Aca vivio findPorNombre, que resolvia el texto de la columna Estado del Word de
// importacion. Se fue con ella: SOL_R_IMPLANTACION_DOCUMENTO no tiene columna de estado, asi
// que la importacion ya no resuelve ese texto contra el catalogo -- lo pasa crudo a la
// previsualizacion y lo descarta. Si algun dia aparece la columna, el @Query era:
//   SELECT e FROM MiniFormEstEty e WHERE UPPER(TRIM(e.estado)) = :nombre
@Repository
public interface MiniFormEstRepository extends CrudRepository<MiniFormEstEty, Long> {
}
