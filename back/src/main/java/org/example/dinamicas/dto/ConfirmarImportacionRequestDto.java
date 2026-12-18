package org.example.dinamicas.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.io.Serializable;
import java.util.List;

/**
 * 🐯 El paso 2: lo que el usuario verifico y acepta guardar.
 *
 * No se vuelve a mandar el Word. Lo que viaja son las filas YA REVISADAS -- puede que
 * editadas en pantalla respecto de lo que se chupo del documento -- y eso es a proposito: lo
 * que manda es lo que el usuario vio y aprobo, no lo que decia el archivo.
 */
public record ConfirmarImportacionRequestDto(
        @NotNull Long idImplantacion,
        @NotNull @Size(min = 1, message = "No hay filas que confirmar")
        @Valid List<ImplantacionDocumentoImportacionRequestDto> filas
) implements Serializable {
}
