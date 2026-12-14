package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.io.Serializable;

// ⭐ Una fila de IMPL_PRUEBAS **sin** el ID_IMPLANTACION. Ver
// ImplantacionChecklistFilaRequestDto: el id del padre va una sola vez, en la raiz.
//
// Aca los catalogos son numeros pelados y no objetos. La diferencia con el checklist no es
// un descuido de este archivo: es la del contrato de produccion, que en la misma API manda
// una cosa en un panel y la otra en el otro.
public record ImplantacionPruebaFilaRequestDto(
        @NotNull Long idTipoPrueba,
        @NotNull Long idEstado,
        @NotNull @Size(max = 100) String ruta,
        @NotNull @Size(max = 100) String alcance,
        @NotNull @Size(max = 100) String resultado,
        @NotNull @Size(max = 100) String comentario
) implements Serializable {
}
