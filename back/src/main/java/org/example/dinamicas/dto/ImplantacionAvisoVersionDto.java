package org.example.dinamicas.dto;

import java.io.Serializable;

public record ImplantacionAvisoVersionDto(
        Long id,
        Long solicitudId,
        String reporte
) implements Serializable {
}
