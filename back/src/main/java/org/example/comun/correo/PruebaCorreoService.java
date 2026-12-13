package org.example.comun.correo;

// ⭐ PRUEBA DE CORREO: el camino mas corto entre "el front apreto un boton" y "el SMTP
// recibio algo". Ver CorreoPruebaDto para el porque.
//
// Esta aparte de TransmisionService a proposito: ese archivo se copia tal cual a
// proyectoDebut y no tiene por que llevarse una herramienta de diagnostico de este repo.
public interface PruebaCorreoService {

    CorreoPruebaDto.Respuesta enviarPrueba(CorreoPruebaDto.Peticion peticion);
}
