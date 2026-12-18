package org.example.dinamicas.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Param;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.dinamicas.model.ImplantacionDocumentoImportacionEty;
import org.example.dinamicas.model.ImplantacionDocumentoImportacionIdEty;

import java.util.List;

// 🐯 IMPORTACION DE DOCUMENTOS DESDE WORD.
@Repository
public interface ImplantacionDocumentoImportacionRepository
        extends CrudRepository<ImplantacionDocumentoImportacionEty, ImplantacionDocumentoImportacionIdEty> {
    @Query("SELECT i FROM ImplantacionDocumentoImportacionEty i "
            + "WHERE i.id.idImplantacion = :solicitudId ORDER BY i.documento.documento")
    List<ImplantacionDocumentoImportacionEty> findBySolicitudId(@Param("solicitudId") Long solicitudId);
}
