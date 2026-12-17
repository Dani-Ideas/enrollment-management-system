package org.example.estaticos.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Repository;
import org.example.estaticos.model.CatEtapaImplantacionEty;

// Igual que MiniFormEstRepository: findPorNombre existia solo para resolver la columna Etapa
// del Word, y SOL_R_IMPLANTACION_DOCUMENTO no tiene esa columna. El @Query era:
//   SELECT e FROM CatEtapaImplantacionEty e WHERE UPPER(TRIM(e.nombre)) = :nombre
@Repository
public interface CatEtapaImplantacionRepository extends CrudRepository<CatEtapaImplantacionEty, Long> {
}
