package org.example.comun.correo;

// ⭐ PRUEBA DE CORREO: el camino mas corto entre "el front apreto un boton" y "el SMTP recibio
// algo".
public interface PruebaCorreoService {
    CorreoPruebaDto.Respuesta enviarPrueba(CorreoPruebaDto.Peticion peticion);
}
