package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.io.Serializable;

/**
 * La subida de una plantilla.
 *
 * El archivo viaja en BASE64 dentro del JSON y no como multipart: el cliente es un unico
 * axios con un solo helper de request, y multipart obligaria a habilitar el proveedor
 * multipart de Jersey. Una plantilla de tabla pesa decenas de KB, asi que el 33% que suma
 * base64 no es problema.
 */
public record PlantillaDocumentoWordRequestDto(
        @NotBlank @Size(max = 200) String nombreArchivo,
        @NotNull String archivoBase64
) implements Serializable {
}
