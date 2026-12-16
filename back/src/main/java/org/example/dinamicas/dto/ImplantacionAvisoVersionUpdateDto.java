package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.io.Serializable;

/**
 * 📢 El cuerpo del PUT de IMPL_AVISO_VERSIONES, con el id de la solicitud ADENTRO.
 *
 * Es la forma del contrato de produccion: alla el front llama
 * actualizarAvisoVersiones(solicitud) con {id, reporte} en el cuerpo y la ruta sin id.
 *
 * `id` es el de la SOLICITUD: IMPL_AVISO_VERSIONES comparte su PK con SOL_N_IMPLANTACION
 * (@MapsId), asi que son el mismo numero.
 */
public record ImplantacionAvisoVersionUpdateDto(
        @NotNull Long id,
        @NotNull @Size(max = 100) String reporte
) implements Serializable {
}
