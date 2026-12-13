package org.example.dinamicas.repository;

import jakarta.data.repository.Delete;
import jakarta.data.repository.Insert;
import jakarta.data.repository.Param;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.dinamicas.model.ImplantacionChecklistTemplateEty;

import java.util.List;

// 📋 PLANTILLAS DE CHECKLIST -- Repositorio sin supertipo: la PK compuesta no entra en
// CrudRepository.

@Repository
public interface ImplantacionChecklistTemplateRepository {
    @Insert
    List<ImplantacionChecklistTemplateEty> insertAll(List<ImplantacionChecklistTemplateEty> filas);

    @Delete
    void deleteAll(List<ImplantacionChecklistTemplateEty> filas);

    @Query("SELECT t FROM ImplantacionChecklistTemplateEty t ORDER BY t.tipoArquitectura.id, t.nombre, t.orden")
    List<ImplantacionChecklistTemplateEty> listarOrdenado();

    @Query("SELECT t FROM ImplantacionChecklistTemplateEty t WHERE t.nombre = :nombre AND t.tipoArquitectura.id = :tipoArquitecturaId ORDER BY t.orden")
    List<ImplantacionChecklistTemplateEty> findByNombreYArquitectura(
            @Param("nombre") String nombre,
            @Param("tipoArquitecturaId") Long tipoArquitecturaId);
}
