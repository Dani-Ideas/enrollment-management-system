package org.example.comun.correo;

import java.util.List;

public record ResultadoCorreo(
        Estado estado,
        String detalle,
        List<String> destinatarios) {
    public enum Estado {
        ENVIADO,
        SIMULADO,
        DESHABILITADO,
        SIN_DESTINATARIOS,
        FALLO
    }

    public ResultadoCorreo {
        destinatarios = destinatarios == null ? List.of() : List.copyOf(destinatarios);
    }

    public boolean enviado() {
        return estado == Estado.ENVIADO || estado == Estado.SIMULADO;
    }

    public boolean simulado() {
        return estado == Estado.SIMULADO;
    }

    public boolean fallo() {
        return estado == Estado.FALLO;
    }

    public static ResultadoCorreo enviado(List<String> destinatarios) {
        return new ResultadoCorreo(Estado.ENVIADO, "Correo enviado.", destinatarios);
    }

    public static ResultadoCorreo simulado(List<String> destinatarios, String motivo) {
        return new ResultadoCorreo(Estado.SIMULADO, motivo, destinatarios);
    }

    public static ResultadoCorreo fallo(List<String> destinatarios, String motivo) {
        return new ResultadoCorreo(Estado.FALLO, motivo, destinatarios);
    }

    public static ResultadoCorreo deshabilitado() {
        return new ResultadoCorreo(Estado.DESHABILITADO, "El envío de correos está deshabilitado.", List.of());
    }

    public static ResultadoCorreo sinDestinatarios() {
        return new ResultadoCorreo(Estado.SIN_DESTINATARIOS,
                "El mensaje no tiene destinatarios: no hay correos cargados para esta solicitud.", List.of());
    }
}
