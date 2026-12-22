package org.example.dinamicas.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Param;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.dinamicas.model.SolNImplantacionResultadoEty;

import java.util.List;

// 🪓 Slice de resultado.
@Repository
public interface SolNImplantacionResultadoRepository extends CrudRepository<SolNImplantacionResultadoEty, Long> {
    // buscarPorImplantacion: el nombre de proyectoDebut. El ORDER BY es agregado: es una
    // secuencia, asi que el orden del id ES el cronologico y el historial se lee en orden.
    @Query("SELECT r FROM SolNImplantacionResultadoEty r WHERE r.solicitud.id = :id ORDER BY r.id ASC")
    List<SolNImplantacionResultadoEty> buscarPorImplantacion(@Param("id") Long id);
}
