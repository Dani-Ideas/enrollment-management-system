package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.io.Serializable;

/**
 * 🐯 La subida del Word lleno. El archivo va en base64 dentro del JSON, igual que la plantilla.
 */
public record ImportarDocumentosWordRequestDto(
        @NotNull Long idImplantacion,
        @Size(max = 200) String nombreArchivo,
        @NotNull String archivoBase64
) implements Serializable {
}
