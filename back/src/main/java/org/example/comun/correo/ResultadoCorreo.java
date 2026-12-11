package org.example.comun.correo;

import java.util.List;

// Como salio el envio. NO existe en proyectoDebut: alla enviarEmail() devuelve void y
// lanza CustomException si el SMTP falla.
//
// Aca devuelve esto en vez de lanzar, por un motivo concreto: los avisos salen de dos
// lugares con necesidades opuestas.
//
//   - el ALTA y el Vo.Bo. completo los dispara el propio backend como efecto secundario de
//     guardar. Ahi una excepcion seria un desastre: un SMTP caido no puede dejar sin crear
//     la solicitud ni devolverle un 500 al usuario;
//   - el correo que el usuario arma en el wizard SI tiene que decirle si salio o no, y
//     DISTINGUIENDO el caso: "no hay SMTP configurado" y "el SMTP lo rechazo" se ven igual
//     desde afuera y no son lo mismo.
//
// Con un resultado con estado, los dos casos se resuelven sin excepciones de control de
// flujo: el primero lo ignora (lo loguea) y el segundo lo traduce a la respuesta HTTP.
public record ResultadoCorreo(
        Estado estado,
        String detalle,
        List<String> destinatarios) {

    public enum Estado {
        // Salio a la red.
        ENVIADO,
        // No hay recurso de correo configurado: el mensaje quedo completo en el log del
        // servidor. No es un error -- es el modo de desarrollo.
        SIMULADO,
        // Apagado por configuracion (la bandera *_HABILITADO).
        DESHABILITADO,
        // Nadie a quien mandarlo: los responsables no tienen CORREO cargado y no habia
        // lista autorizada.
        SIN_DESTINATARIOS,
        // El servidor de correo lo rechazo.
        FALLO
    }

    public ResultadoCorreo {
        destinatarios = destinatarios == null ? List.of() : List.copyOf(destinatarios);
    }

    // "Salio bien", desde el punto de vista de quien lo pidio: simulado cuenta como bien,
    // porque no falló nada -- falta configurar el servidor, y eso lo dice simulado().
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
