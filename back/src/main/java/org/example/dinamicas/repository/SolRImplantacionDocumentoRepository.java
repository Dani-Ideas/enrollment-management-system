package org.example.dinamicas.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Param;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.dinamicas.model.SolRImplantacionDocumentoEty;
import org.example.dinamicas.model.SolRImplantacionDocumentoIdEty;

import java.util.List;

// 🐯 IMPORTACION DE DOCUMENTOS DESDE WORD.
@Repository
public interface SolRImplantacionDocumentoRepository
        extends CrudRepository<SolRImplantacionDocumentoEty, SolRImplantacionDocumentoIdEty> {
    @Query("SELECT i FROM SolRImplantacionDocumentoEty i "
            + "WHERE i.id.idImplantacion = :solicitudId ORDER BY i.documento.documento")
    List<SolRImplantacionDocumentoEty> findBySolicitudId(@Param("solicitudId") Long solicitudId);
}
