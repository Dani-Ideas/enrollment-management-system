package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotNull;

import java.io.Serializable;

/**
 * 🐯 Alta o edicion de UNA fila de SOL_R_IMPLANTACION_DOCUMENTO.
 *
 * La clave completa viaja en el cuerpo -- idImplantacion + idDocumento -- igual que en
 * pruebas, asi que el guardado es un upsert y no hace falta id en la ruta.
 *
 * ❗ ESTE ES EL DTO QUE LLEGA A LA BASE, y por eso NO tiene estado ni etapa: la tabla real no
 *    tiene esas columnas. Si alguna vez aparecen, se agregan aca y en la entidad a la vez.
 */
public record SolRImplantacionDocumentoRequestDto(
        @NotNull Long idImplantacion,
        @NotNull Long idDocumento,
        boolean completo,
        // 📍 @NotNull porque ID_ESTADO es NOT NULL en la tabla: una fila sin estado no se acepta.
        // El front no deja llegar ninguna -- rechaza en la verificacion la fila cuyo texto de
        // Estado no resuelva contra el catalogo --, asi que esto es la red de abajo.
        @NotNull Long idEstado
) implements Serializable {
}
