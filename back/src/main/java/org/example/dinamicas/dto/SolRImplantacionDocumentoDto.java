package org.example.dinamicas.dto;

import org.example.estaticos.dto.CatDocumentoDto;
import org.example.estaticos.dto.MiniFormEstDto;

import java.io.Serializable;

/**
 * 🐯 Una fila de SOL_R_IMPLANTACION_DOCUMENTO: el documento del catalogo y si esta completo.
 *
 * El catalogo va anidado, como en el resto de las respuestas de este contrato: la pantalla
 * necesita el id para identificar la fila y el texto para mostrarla.
 *
 * 📍❗ SI lleva estado. El comentario anterior decia que no, y quedo falso cuando la tabla
 *    sumo ID_ESTADO: es lo unico que esta fila guarda de verdad. Va anidado y nullable,
 *    porque las filas insertadas antes de que la columna existiera lo tienen en nulo.
 *
 *    La ETAPA si sigue sin columna: lo que el Word trae bajo ese nombre viaja solo en
 *    PrevisualizacionImportacionDto.FilaLeida, que no se persiste.
 */
public record SolRImplantacionDocumentoDto(
        // La solicitud ENTERA, no su id, aunque el nombre diga `id`.
        SolNImplantacionDto idImplantacion,
        CatDocumentoDto documento,
        boolean completo,
        MiniFormEstDto estado
) implements Serializable {
}
