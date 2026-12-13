package org.example.dinamicas.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Param;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.dinamicas.model.ImplantacionDocumentoEty;

import java.util.Optional;

@Repository
public interface ImplantacionDocumentoRepository extends CrudRepository<ImplantacionDocumentoEty, Long> {
    @Query("SELECT d FROM ImplantacionDocumentoEty d WHERE d.solicitud.id = :solicitudId")
    Optional<ImplantacionDocumentoEty> findBySolicitudId(@Param("solicitudId") Long solicitudId);
}
