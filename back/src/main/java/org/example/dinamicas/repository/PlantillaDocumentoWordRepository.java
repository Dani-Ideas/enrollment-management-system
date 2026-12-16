package org.example.dinamicas.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.dinamicas.model.PlantillaDocumentoWordEty;

import java.util.List;

@Repository
public interface PlantillaDocumentoWordRepository extends CrudRepository<PlantillaDocumentoWordEty, Long> {
    /** La vigente. Si hay varias activas por un guardado a medias, gana la ultima cargada. */
    @Query("SELECT p FROM PlantillaDocumentoWordEty p WHERE p.activa = TRUE ORDER BY p.fechaCarga DESC")
    List<PlantillaDocumentoWordEty> listarActivas();

    @Query("SELECT p FROM PlantillaDocumentoWordEty p ORDER BY p.fechaCarga DESC")
    List<PlantillaDocumentoWordEty> listarTodas();
}
