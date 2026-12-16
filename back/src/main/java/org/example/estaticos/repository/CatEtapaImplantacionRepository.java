package org.example.estaticos.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Param;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.estaticos.model.CatEtapaImplantacionEty;

import java.util.Optional;

@Repository
public interface CatEtapaImplantacionRepository extends CrudRepository<CatEtapaImplantacionEty, Long> {
    /** Etapa por su nombre, para la importacion del Word. Mismo criterio que MiniFormEst. */
    @Query("SELECT e FROM CatEtapaImplantacionEty e WHERE UPPER(TRIM(e.nombre)) = :nombre")
    Optional<CatEtapaImplantacionEty> findPorNombre(@Param("nombre") String nombreEnMayusculas);
}
