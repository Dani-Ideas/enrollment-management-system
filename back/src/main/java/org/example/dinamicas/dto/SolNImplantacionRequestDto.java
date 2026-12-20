package org.example.dinamicas.dto;

import jakarta.json.bind.annotation.JsonbDateFormat;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.example.comun.FormatosJson;

import java.io.Serializable;
import java.time.LocalDateTime;

public record SolNImplantacionRequestDto(
        Long idImplantacion,
        @NotNull Long idEstado,
        @NotNull Long idSistema,
        @NotNull Long idResponsableProyecto,
        @NotNull Long idResponsableDesarrollo,
        @NotNull Long idResponsableImplantacion,
        @NotNull Long idAmbiente,
        @NotNull @Size(max = 255) String proyecto,
        @NotNull @Size(max = 50) String version,
        @NotBlank String descripcion,
        @NotNull @JsonbDateFormat(FormatosJson.FECHA_HORA) LocalDateTime fechaImplantacionPlaneada,
        @JsonbDateFormat(FormatosJson.FECHA_HORA) LocalDateTime fechaImplantacionReal
) implements Serializable {
}
