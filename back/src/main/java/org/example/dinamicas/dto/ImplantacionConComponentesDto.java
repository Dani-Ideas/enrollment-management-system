package org.example.dinamicas.dto;

import java.io.Serializable;
import java.util.List;

public record ImplantacionConComponentesDto(
        SolNImplantacionDto implantacion,
        List<ComponenteDto> componentes
) implements Serializable {
}
