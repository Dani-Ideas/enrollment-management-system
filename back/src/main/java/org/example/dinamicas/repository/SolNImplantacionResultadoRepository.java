package org.example.dinamicas.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Param;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.dinamicas.model.SolNImplantacionResultadoEty;

import java.util.List;

@Repository
public interface SolNImplantacionResultadoRepository extends CrudRepository<SolNImplantacionResultadoEty, Long> {
    // Ordenado por id ascendente: es una secuencia, asi que el orden del id ES el cronologico.
    @Query("SELECT r FROM SolNImplantacionResultadoEty r WHERE r.solicitud.id = :solicitudId ORDER BY r.id ASC")
    List<SolNImplantacionResultadoEty> findBySolicitudId(@Param("solicitudId") Long solicitudId);
}
