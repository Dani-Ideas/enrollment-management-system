package org.example.dinamicas.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Param;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.dinamicas.model.ImplantacionAvisoVersionEty;

import java.util.Optional;

@Repository
public interface ImplantacionAvisoVersionRepository extends CrudRepository<ImplantacionAvisoVersionEty, Long> {
    @Query("SELECT a FROM ImplantacionAvisoVersionEty a WHERE a.solicitud.id = :solicitudId")
    Optional<ImplantacionAvisoVersionEty> findBySolicitudId(@Param("solicitudId") Long solicitudId);
}
