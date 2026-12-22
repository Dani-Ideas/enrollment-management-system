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
    // LEFT JOIN FETCH del estado: es @ManyToOne LAZY y NO es parte de la PK compuesta, asi
    // que a diferencia de solicitud y documento su proxy no lo inicializa nadie y el mapper lo
    // leia como null -- la columna se guardaba y no habia forma de volver a leerla.
    // LEFT y no INNER porque ID_ESTADO es nullable: las filas viejas lo tienen en nulo y un
    // inner join las dejaria fuera de la lista.
    @Query("SELECT i FROM SolRImplantacionDocumentoEty i "
            + "LEFT JOIN FETCH i.estado "
            + "WHERE i.id.idImplantacion = :solicitudId ORDER BY i.documento.documento")
    List<SolRImplantacionDocumentoEty> findBySolicitudId(@Param("solicitudId") Long solicitudId);
}
