package org.example.dinamicas.dto;

import jakarta.json.bind.annotation.JsonbDateFormat;
import org.example.comun.FormatosJson;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * Los METADATOS de la plantilla, sin los bytes: es lo que la pantalla necesita para decir
 * "hay plantilla, se llama X, pesa Y". El archivo se baja por su propio endpoint.
 */
public record PlantillaDocumentoWordDto(
        Long id,
        String nombreArchivo,
        long tamanoBytes,
        @JsonbDateFormat(FormatosJson.FECHA_HORA) LocalDateTime fechaCarga,
        boolean activa
) implements Serializable {
}
