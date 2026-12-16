package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.io.Serializable;

/**
 * 📄 El cuerpo del PUT de IMPL_DOCUMENTO, con el id de la solicitud ADENTRO.
 *
 * Es la forma del contrato de produccion: los paneles no cuelgan de /solicitudes/{id}/...,
 * son recursos de primer nivel y el id viaja en el cuerpo. Ver el DTO hermano del aviso de
 * versiones, que es igual con otro campo.
 *
 * `id` es el de la SOLICITUD, no el de una fila de documento: IMPL_DOCUMENTO comparte su PK
 * con SOL_N_IMPLANTACION (@MapsId), asi que son el mismo numero.
 */
public record ImplantacionDocumentoUpdateDto(
        @NotNull Long id,
        boolean completo,
        @NotNull @Size(max = 100) String comentario
) implements Serializable {
}
