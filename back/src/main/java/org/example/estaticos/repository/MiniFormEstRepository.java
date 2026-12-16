package org.example.estaticos.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Param;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.estaticos.model.MiniFormEstEty;

import java.util.Optional;

@Repository
public interface MiniFormEstRepository extends CrudRepository<MiniFormEstEty, Long> {
    /**
     * Estado por su texto, para resolver lo que el usuario escribio en el Word de
     * importacion. Va contra la base y no contra CatalogoImplantacionCache a proposito: la
     * cache se carga una sola vez al arrancar, asi que un estado agregado despues del ultimo
     * despliegue no estaria ahi y la importacion lo rechazaria sin motivo.
     */
    @Query("SELECT e FROM MiniFormEstEty e WHERE UPPER(TRIM(e.estado)) = :nombre")
    Optional<MiniFormEstEty> findPorNombre(@Param("nombre") String nombreEnMayusculas);
}
