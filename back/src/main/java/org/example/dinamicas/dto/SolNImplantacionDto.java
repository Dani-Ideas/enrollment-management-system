package org.example.dinamicas.dto;

import jakarta.json.bind.annotation.JsonbDateFormat;
import org.example.comun.FormatosJson;
import org.example.estaticos.dto.MiniFormAmbDto;
import org.example.estaticos.dto.MiniFormEstDto;
import org.example.estaticos.dto.MiniFormRespDto;
import org.example.estaticos.dto.MiniFormSisDto;

import java.io.Serializable;
import java.time.LocalDateTime;

public record SolNImplantacionDto(
        Long idImplantacion,
        MiniFormEstDto estado,
        MiniFormSisDto sistema,
        MiniFormRespDto responsableProyecto,
        MiniFormRespDto responsableDesarrollo,
        MiniFormRespDto responsableImplantacion,
        MiniFormAmbDto ambiente,
        String proyecto,
        String version,
        String descripcion,
        @JsonbDateFormat(FormatosJson.FECHA_HORA) LocalDateTime fechaImplantacionPlaneada,
        @JsonbDateFormat(FormatosJson.FECHA_HORA) LocalDateTime fechaImplantacionReal
) implements Serializable {
}
