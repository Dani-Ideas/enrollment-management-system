package org.example.estaticos.dto;

import java.io.Serializable;

// 📋 PLANTILLAS DE CHECKLIST -- DTO del catalogo de arquitecturas.

public record CatTipoArquitecturaDto(
        Long id,
        String nombre
) implements Serializable {
}
