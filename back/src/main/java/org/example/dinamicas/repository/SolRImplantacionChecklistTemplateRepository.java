package org.example.dinamicas.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Param;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.dinamicas.model.SolRImplantacionChecklistTemplateEty;
import org.example.dinamicas.model.SolRImplantacionChecklistTemplateIdEty;

import java.util.List;

/**
 * 📋 La clave de este repositorio es SolRImplantacionChecklistTemplateIdEty, no Integer:
 * SOL_R_IMPLANTACION_CHECKLIST_TEMPLATE tiene PK compuesta (id_checklist_templante, orden).
 *
 * Misma forma que ImplantacionPruebaRepository y SolRImplantacionDocumentoRepository: como la
 * clave es un @Embeddable y no un @IdClass, findById() recibe UN objeto.
 *
 * findByChecklistId es el nombre de alla: trae las filas que comparten un id. obtenerPorId usa
 * findById() con la clave entera, asi que no necesita consulta propia.
 */
@Repository
public interface SolRImplantacionChecklistTemplateRepository
        extends CrudRepository<SolRImplantacionChecklistTemplateEty, SolRImplantacionChecklistTemplateIdEty> {

    @Query("SELECT t FROM SolRImplantacionChecklistTemplateEty t ORDER BY t.idEtapaImplantacion.id, t.id.orden")
    List<SolRImplantacionChecklistTemplateEty> listarOrdenado();

    @Query("SELECT t FROM SolRImplantacionChecklistTemplateEty t WHERE t.idEtapaImplantacion.id = :idEtapaImplantacion ORDER BY t.id.orden")
    List<SolRImplantacionChecklistTemplateEty> findByEtapa(
            @Param("idEtapaImplantacion") Long idEtapaImplantacion);

    @Query("SELECT t FROM SolRImplantacionChecklistTemplateEty t WHERE t.id.id = :id ORDER BY t.id.orden")
    List<SolRImplantacionChecklistTemplateEty> findByChecklistId(@Param("id") Integer id);

    @Query("SELECT COALESCE(MAX(t.id.orden), -1) FROM SolRImplantacionChecklistTemplateEty t WHERE t.idEtapaImplantacion.id = :idEtapaImplantacion")
    Integer maximoOrdenDeEtapa(@Param("idEtapaImplantacion") Long idEtapaImplantacion);
}
