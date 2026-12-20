package org.example.estaticos.dto;

import java.io.Serializable;

public record MiniFormRespDto(
        Long idResponsable,
        String nombreLargo,
        String correo,
        Long idTipoRol,
        Boolean activo
) implements Serializable {
}
