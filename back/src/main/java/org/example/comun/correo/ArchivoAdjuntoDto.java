package org.example.comun.correo;

// Un adjunto: el nombre SIN extension, la extension aparte y el contenido en bytes.
//
// Misma forma que ArchivoAdjuntoDto de proyectoDebut, porque TransmisionServiceImpl decide
// el MIME type por la extension (ver TIPOS_MIME alla): si el nombre viniera entero habria
// que partirlo justo antes de usarlo.
//
// Hoy NINGUN correo de implantacion manda adjuntos. Esta igual porque el emisor es el mismo
// archivo en los dos proyectos, y alla si se usa (generarCorreoCOI manda xls y pdf).
public record ArchivoAdjuntoDto(
        String nombre,
        String extension,
        byte[] contenido) {
}
