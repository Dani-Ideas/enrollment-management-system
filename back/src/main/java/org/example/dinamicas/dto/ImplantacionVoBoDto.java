package org.example.dinamicas.dto;

import java.io.Serializable;

public record ImplantacionVoBoDto(
        Long id,
        boolean pruebas,
        boolean checklist,
        boolean documentacion
) implements Serializable {
}
