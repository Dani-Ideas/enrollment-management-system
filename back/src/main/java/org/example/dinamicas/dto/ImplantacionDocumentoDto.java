package org.example.dinamicas.dto;

import java.io.Serializable;

// ❗ "id" ES el id de la solicitud: la PK de IMPL_DOCUMENTO es tambien la FK, una sola
//    columna. Habia un "solicitudId" aparte que no existe en la tabla real.
public record ImplantacionDocumentoDto(
        // ❗ snake_case, la UNICA del contrato. Es la clave que espera el front
        //    (SolNImplantacionDocumentoDto). Era `Long id`.
        Long id_implantacion,
        boolean completo,
        String comentario
) implements Serializable {
}
