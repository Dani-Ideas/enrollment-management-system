package org.example.comun.correo;

// El envio de correo, visto desde quien lo usa: se le pasa un mensaje y se desentiende.
//
// La implementacion es ASINCRONA y NO propaga excepciones (ver ServicioCorreoImpl): quien
// llama no se bloquea esperando al SMTP y, sobre todo, no se queda sin crear la solicitud
// porque el servidor de correo este caido. Es a proposito: el aviso es un efecto
// secundario del alta, no parte del alta.
public interface ServicioCorreo {

    void enviar(MensajeCorreo mensaje);
}
