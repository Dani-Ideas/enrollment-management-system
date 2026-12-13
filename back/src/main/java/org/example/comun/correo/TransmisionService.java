package org.example.comun.correo;

public interface TransmisionService {
    ResultadoCorreo enviarEmail(CorreoDto msj, String parametroHabilitado);

    void enviarEnSegundoPlano(CorreoDto msj, String parametroHabilitado);
}
