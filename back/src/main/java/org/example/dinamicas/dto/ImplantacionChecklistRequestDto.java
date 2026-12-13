package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.example.estaticos.dto.CatEtapaImplantacionDto;
import org.example.estaticos.dto.MiniFormEstDto;
import org.example.estaticos.dto.MiniFormRespDto;

import java.io.Serializable;

public record ImplantacionChecklistRequestDto(
        @NotNull Long idImplantacion,
        @NotNull CatEtapaImplantacionDto idEtapaImplantacion,
        @NotNull MiniFormEstDto idEstado,
        @NotNull MiniFormRespDto idResponsable,
        @NotNull @Size(max = 100) String seccion,
        @NotNull @Size(max = 100) String actividad,
        @NotNull @Size(max = 100) String descripcion,
        @NotNull @Size(max = 100) String conexion,
        @Size(max = 100) String comentario
) implements Serializable {
}
