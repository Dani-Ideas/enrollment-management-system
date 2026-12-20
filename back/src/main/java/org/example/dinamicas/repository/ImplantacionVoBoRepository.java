package org.example.dinamicas.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Param;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.dinamicas.model.ImplantacionVoBoEty;

import java.util.Optional;

@Repository
public interface ImplantacionVoBoRepository extends CrudRepository<ImplantacionVoBoEty, Long> {
    @Query("SELECT v FROM ImplantacionVoBoEty v WHERE v.solicitud.id = :solicitudId")
    Optional<ImplantacionVoBoEty> findBySolicitudId(@Param("solicitudId") Long solicitudId);
}
