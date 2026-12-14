package org.example.dinamicas.dto;

import java.io.Serializable;

// ❗ "id" ES el id de la solicitud: la PK de IMPL_AVISO_VERSIONES es tambien la FK, una sola
//    columna. Habia un "solicitudId" aparte que no existe en la tabla real.
public record ImplantacionAvisoVersionDto(
        Long id,
        String reporte
) implements Serializable {
}
