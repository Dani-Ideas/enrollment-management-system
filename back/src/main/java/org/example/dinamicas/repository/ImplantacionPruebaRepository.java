package org.example.dinamicas.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Param;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.dinamicas.model.ImplantacionPruebaEty;

import java.util.List;

@Repository
public interface ImplantacionPruebaRepository extends CrudRepository<ImplantacionPruebaEty, Long> {
    @Query("SELECT p FROM ImplantacionPruebaEty p WHERE p.solicitud.id = :solicitudId")
    List<ImplantacionPruebaEty> findBySolicitudId(@Param("solicitudId") Long solicitudId);
}
