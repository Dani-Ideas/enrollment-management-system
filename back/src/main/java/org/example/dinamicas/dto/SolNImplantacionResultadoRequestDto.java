package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.example.estaticos.dto.MiniFormEstDto;

import java.io.Serializable;

/**
 * 🪓 Lo que manda el combo mas el cuadro de texto.
 *
 * `idEstado` viaja como el objeto entero del catalogo, igual que en el checklist: el nombre
 * dice `id` pero adentro va {idEstado, estado}. El service lee solo la PK y resuelve la fila
 * real contra MINIFORMEST, asi que lo que el cliente mande en `estado` no se usa para nada.
 */
public record SolNImplantacionResultadoRequestDto(
        @NotNull Long idImplantacion,
        @NotNull MiniFormEstDto idEstado,
        @NotNull @Size(max = 100) String comentario
) implements Serializable {
}
