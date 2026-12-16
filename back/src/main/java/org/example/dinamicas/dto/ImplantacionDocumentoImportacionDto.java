package org.example.dinamicas.dto;

import org.example.estaticos.dto.CatDocumentoDto;
import org.example.estaticos.dto.CatEtapaImplantacionDto;
import org.example.estaticos.dto.MiniFormEstDto;

import java.io.Serializable;

/**
 * Una fila importada. Los catalogos van anidados, como en el resto de las respuestas de este
 * contrato: la pantalla necesita el id para preseleccionar el <select> y el texto para
 * mostrarlo.
 *
 * `etapa` puede venir null: es el unico campo opcional.
 */
public record ImplantacionDocumentoImportacionDto(
        Long idImplantacion,
        CatDocumentoDto documento,
        MiniFormEstDto estado,
        CatEtapaImplantacionDto etapa,
        boolean proyectoTi
) implements Serializable {
}
