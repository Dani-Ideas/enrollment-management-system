package org.example.estaticos.dto;

import java.io.Serializable;

// 🐯 IMPORTACION DE DOCUMENTOS DESDE WORD.
public record CatDocumentoDto(
        Long id,
        String documento,
        boolean proyectoTi
) implements Serializable {
}
