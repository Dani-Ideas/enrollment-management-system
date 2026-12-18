package org.example.estaticos.repository;

import jakarta.data.repository.CrudRepository;
import jakarta.data.repository.Param;
import jakarta.data.repository.Query;
import jakarta.data.repository.Repository;
import org.example.estaticos.model.CatDocumentoEty;

import java.util.List;
import java.util.Optional;

// 🐯 IMPORTACION DE DOCUMENTOS DESDE WORD.
@Repository
public interface CatDocumentoRepository extends CrudRepository<CatDocumentoEty, Long> {
    /**
     * Busqueda por el texto del documento, que es con lo que llega una fila del Word: el
     * usuario escribe (o pega) el nombre, no el id.
     *
     * Compara en mayusculas y sin espacios de los bordes porque lo que entra es texto
     * tipeado a mano en Word: "Manual de usuario " y "manual de usuario" tienen que caer en
     * la misma fila del catalogo.
     */
    @Query("SELECT c FROM CatDocumentoEty c WHERE UPPER(TRIM(c.documento)) = :nombre")
    Optional<CatDocumentoEty> findPorNombre(@Param("nombre") String nombreEnMayusculas);

    @Query("SELECT c FROM CatDocumentoEty c ORDER BY c.documento")
    List<CatDocumentoEty> listarOrdenados();
}
