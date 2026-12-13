package org.example.comun.correo;

public record ArchivoAdjuntoDto(
        String nombre,
        String extension,
        byte[] contenido) {
}
