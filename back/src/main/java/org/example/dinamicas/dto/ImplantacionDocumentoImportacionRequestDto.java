package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotNull;

import java.io.Serializable;

/**
 * Alta o edicion de UNA fila importada, desde la pantalla (no desde el Word).
 *
 * La clave completa viaja en el cuerpo -- idImplantacion + idDocumento -- igual que en
 * pruebas, asi que el guardado es un upsert y no hace falta id en la ruta.
 *
 * idEtapaImplantacion es el unico que admite null.
 */
public record ImplantacionDocumentoImportacionRequestDto(
        @NotNull Long idImplantacion,
        @NotNull Long idDocumento,
        @NotNull Long idEstado,
        Long idEtapaImplantacion,
        boolean proyectoTi
) implements Serializable {
}
