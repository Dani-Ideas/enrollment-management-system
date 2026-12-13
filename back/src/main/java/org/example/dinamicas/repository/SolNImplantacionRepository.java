package org.example.dinamicas.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.dinamicas.model.SolNImplantacionEty;

import java.util.List;

@Repository
public interface SolNImplantacionRepository extends CrudRepository<SolNImplantacionEty, Long> {
    @Query("""
            SELECT s FROM SolNImplantacionEty s
            JOIN FETCH s.estado
            JOIN FETCH s.sistema
            JOIN FETCH s.responsableProyecto
            JOIN FETCH s.responsableDesarrollo
            JOIN FETCH s.responsableImplantacion
            JOIN FETCH s.ambiente
            ORDER BY s.id""")
    List<SolNImplantacionEty> listarConCatalogos();
}
