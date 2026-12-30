package org.example.dinamicas.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Param;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.dinamicas.model.ImplantacionChecklistTemplateEty;

import java.util.List;

// 📋 PLANTILLAS DE CHECKLIST -- Ya con CrudRepository: al pasar a id propio la PK dejo de
// ser compuesta, que era lo unico que lo impedia.

@Repository
public interface ImplantacionChecklistTemplateRepository
        extends CrudRepository<ImplantacionChecklistTemplateEty, Long> {

    @Query("SELECT t FROM ImplantacionChecklistTemplateEty t ORDER BY t.etapaImplantacion.id, t.orden")
    List<ImplantacionChecklistTemplateEty> listarOrdenado();

    @Query("SELECT t FROM ImplantacionChecklistTemplateEty t WHERE t.etapaImplantacion.id = :idEtapaImplantacion ORDER BY t.orden")
    List<ImplantacionChecklistTemplateEty> findByEtapa(
            @Param("idEtapaImplantacion") Long idEtapaImplantacion);
}
