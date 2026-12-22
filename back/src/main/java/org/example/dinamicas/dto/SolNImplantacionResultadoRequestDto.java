package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.io.Serializable;

/**
 * 🪓 Lo que manda el combo mas el cuadro de texto.
 *
 * Viaja `idEstado` y no el nombre: con el id se actualiza SOL_N_IMPLANTACION.ID_ESTADO, que es
 * el estado vigente. El nombre que se guarda en el historial lo resuelve el service contra
 * MINIFORMEST, para que no dependa de lo que escriba el cliente.
 */
public record SolNImplantacionResultadoRequestDto(
        @NotNull Long idImplantacion,
        @NotNull Long idEstado,
        @NotNull @Size(max = 100) String comentario
) implements Serializable {
}
