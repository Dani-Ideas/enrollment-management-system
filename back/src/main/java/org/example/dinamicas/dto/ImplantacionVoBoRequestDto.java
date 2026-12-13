package org.example.dinamicas.dto;

import java.io.Serializable;

public record ImplantacionVoBoRequestDto(
        Long id,
        boolean pruebas,
        boolean checklist,
        boolean documentacion,
        // Solo el id, como en pruebas. Si viene null NO se toca el estado guardado (ver
        // nullValuePropertyMappingStrategy en ImplantacionVoBoMapper): asi el recalculador
        // y cualquier PUT que no hable de revision dejan la revision como estaba.
        Long idEstado
) implements Serializable {
}
