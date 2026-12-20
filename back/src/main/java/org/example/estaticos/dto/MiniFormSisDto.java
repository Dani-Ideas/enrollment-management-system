package org.example.estaticos.dto;

import java.io.Serializable;

public record MiniFormSisDto(
        Long idSistema,
        String nombre
) implements Serializable {
}
