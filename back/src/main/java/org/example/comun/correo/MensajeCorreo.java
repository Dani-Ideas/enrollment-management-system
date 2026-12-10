package org.example.comun.correo;

import java.util.List;

// Un correo listo para salir: a quien, con que asunto y con que cuerpo. Texto plano, sin
// adjuntos ni HTML -- los avisos de implantacion no los necesitan, y el cuerpo armado a
// mano es mucho mas facil de revisar en el log cuando el envio esta en modo simulado.
//
// Deliberadamente NO sabe nada de solicitudes ni de implantaciones: es el contrato entre
// quien redacta (dinamicas/correo/PlantillasCorreoImplantacion) y quien envia
// (ServicioCorreoImpl). Por eso vive en comun/ y no en dinamicas/.
public record MensajeCorreo(
        List<String> destinatarios,
        String asunto,
        String cuerpo) {

    public MensajeCorreo {
        destinatarios = destinatarios == null ? List.of() : List.copyOf(destinatarios);
    }

    // Sin destinatarios no hay nada que enviar. Lo pregunta el servicio antes de abrir el
    // transporte: una solicitud cuyos responsables no tienen CORREO cargado no es un error,
    // simplemente no genera aviso.
    public boolean sinDestinatarios() {
        return destinatarios.isEmpty();
    }
}
