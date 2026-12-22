package org.example.dinamicas.dto;

import jakarta.json.bind.annotation.JsonbDateFormat;
import org.example.comun.FormatosJson;

import java.io.Serializable;
import java.time.LocalDateTime;

/** 🪓 Una fila del historial. `estado` es el nombre congelado, no un id. */
public record SolNImplantacionResultadoDto(
        Long id,
        Long idImplantacion,
        String estado,
        String comentario,
        @JsonbDateFormat(FormatosJson.FECHA_HORA) LocalDateTime fechaRegistro
) implements Serializable {
}
