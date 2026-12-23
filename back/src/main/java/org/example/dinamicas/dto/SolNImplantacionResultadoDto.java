package org.example.dinamicas.dto;

import jakarta.json.bind.annotation.JsonbDateFormat;
import org.example.comun.FormatosJson;

import org.example.estaticos.dto.MiniFormEstDto;

import java.io.Serializable;
import java.time.LocalDateTime;

/** 🪓 Una fila del historial. El catalogo va anidado y el campo se llama igual que en la
 *  entidad, asi el mapper no necesita ni un @Mapping. */
public record SolNImplantacionResultadoDto(
        Long id,
        Long idImplantacion,
        MiniFormEstDto idEstado,
        String comentario,
        @JsonbDateFormat(FormatosJson.FECHA_HORA) LocalDateTime fechaRegistro
) implements Serializable {
}
