package org.example.dinamicas.dto;

import org.example.estaticos.dto.MiniFormEstDto;

import java.io.Serializable;

public record ImplantacionVoBoDto(
        Long id,
        boolean pruebas,
        boolean checklist,
        boolean documentacion,
        // El catalogo anidado, como en el resto de las respuestas: la pantalla necesita el
        // id para preseleccionar el <select>. null = sin revisar.
        MiniFormEstDto estado
) implements Serializable {
}
