package org.example.dinamicas.dto;

import org.example.estaticos.dto.CatTipoPruebaDto;
import org.example.estaticos.dto.MiniFormEstDto;

import java.io.Serializable;

public record ImplantacionPruebaDto(
        Long id,
        Long idImplantacion,
        CatTipoPruebaDto idTipoPrueba,
        MiniFormEstDto idEstado,
        String ruta,
        String alcance,
        String resultado,
        String comentario
) implements Serializable {
}
