package org.example.comun.correo;

import jakarta.ejb.Asynchronous;
import jakarta.ejb.Stateless;
import jakarta.mail.Message;
import jakarta.mail.Session;
import jakarta.mail.Transport;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import javax.naming.InitialContext;
import javax.naming.NamingException;

import java.util.logging.Level;
import java.util.logging.Logger;

// COMO FUNCIONA EL ENVIO DE CORREO EN JAKARTA EE
// ==============================================
//
// La aplicacion NO habla SMTP: no abre sockets, no maneja credenciales ni reintentos. De
// eso se encarga una implementacion de Jakarta Mail (en GlassFish 8 es angus-mail.jar, que
// ya viene en glassfish/modules/ -- por eso este proyecto no agrega ninguna dependencia:
// jakarta.mail-api llega como "provided" dentro de jakarta.jakartaee-api).
//
// El objeto central es una jakarta.mail.Session: lleva la configuracion del servidor de
// salida (host, puerto, usuario, contrasena, TLS). Hay dos formas de obtenerla:
//
//   1. Session.getInstance(propiedades) -- la aplicacion trae la configuracion adentro.
//      NO se usa aca: obligaria a poner host y contrasena del SMTP en el codigo o en un
//      archivo del repo, que es justo lo que no se quiere trackear en git.
//
//   2. Un RECURSO del servidor, configurado una vez en GlassFish y buscado por JNDI.
//      Es la que se usa. La configuracion vive en el dominio de GlassFish (domain.xml),
//      fuera del repositorio, y la aplicacion solo conoce el NOMBRE del recurso.
//
//      En GlassFish se crea asi (una sola vez, con el servidor arriba):
//
//        asadmin create-javamail-resource \
//          --mailhost smtp.midominio.com \
//          --mailuser usuario \
//          --fromaddress correoEjemplo@correo.com \
//          --property mail.smtp.port=587:mail.smtp.auth=true:mail.smtp.starttls.enable=true \
//          mail/gdso
//
// MODO SIMULADO
// =============
//
// Mientras no exista el recurso mail/gdso, este servicio NO falla: registra el correo
// completo en el log del servidor y sigue. Es deliberado, por dos razones:
//
//   - el recurso no esta creado en el entorno de desarrollo, y si inyectaramos la Session
//     con @Resource(lookup = "mail/gdso") GlassFish podria rechazar el DESPLIEGUE entero
//     por una referencia a un recurso que no existe. Por eso la Session se busca por JNDI
//     a mano, en tiempo de envio y dentro de un try: sin recurso, el deploy sigue sano;
//   - asi se puede ver exactamente que se habria enviado antes de tener un SMTP de verdad.
//
// Para pasar a envio real no hay que tocar este archivo: alcanza con crear el recurso.
@Stateless
public class ServicioCorreoImpl implements ServicioCorreo {

    private static final Logger LOG = Logger.getLogger(ServicioCorreoImpl.class.getName());

    // El nombre JNDI del recurso de GlassFish. Lo unico que la aplicacion sabe del SMTP.
    private static final String RECURSO_JNDI = "mail/gdso";

    // Remitente de reserva. Es el UNICO correo que vive en el codigo, y es un placeholder a
    // proposito: el remitente de verdad sale de --fromaddress del recurso de GlassFish, y
    // los destinatarios salen de MINIFORMRESP.CORREO en la base. En git no queda ninguna
    // direccion real.
    private static final String REMITENTE_POR_DEFECTO = "correoEjemplo@correo.com";

    @Override
    @Asynchronous
    public void enviar(MensajeCorreo mensaje) {
        if (mensaje == null || mensaje.sinDestinatarios()) {
            // Sin destinatarios no es un error: los responsables de esa solicitud todavia
            // no tienen CORREO cargado. Se avisa en FINE para no ensuciar el log.
            LOG.fine("Correo omitido: el mensaje no tiene destinatarios.");
            return;
        }

        Session sesion = buscarSesion();
        if (sesion == null) {
            registrarSimulado(mensaje);
            return;
        }

        try {
            MimeMessage mime = new MimeMessage(sesion);

            // El remitente: primero lo que diga el recurso (--fromaddress queda como la
            // propiedad mail.from), y si no dice nada, el placeholder.
            String remitente = sesion.getProperty("mail.from");
            mime.setFrom(new InternetAddress(
                    remitente == null || remitente.isBlank() ? REMITENTE_POR_DEFECTO : remitente));

            for (String destinatario : mensaje.destinatarios()) {
                mime.addRecipient(Message.RecipientType.TO, new InternetAddress(destinatario));
            }

            // UTF-8 explicito: sin esto los acentos y la "n~" de los asuntos
            // ("Solicitud creada - implantacion") llegan como basura a varios clientes.
            mime.setSubject(mensaje.asunto(), "UTF-8");
            mime.setText(mensaje.cuerpo(), "UTF-8");

            Transport.send(mime);
            LOG.info(() -> "Correo enviado a " + mensaje.destinatarios() + ": " + mensaje.asunto());

        } catch (Exception e) {
            // A PROPOSITO no se re-lanza. Este metodo corre asincrono y fuera de la
            // transaccion de quien lo llamo, pero igual: que el SMTP rechace un aviso no
            // puede dejar sin crear la solicitud ni devolverle un 500 al usuario. Queda en
            // el log, con el mensaje completo para poder reenviarlo a mano.
            LOG.log(Level.WARNING, "No se pudo enviar el correo: " + mensaje.asunto(), e);
            registrarSimulado(mensaje);
        }
    }

    // Busqueda JNDI tolerante: si el recurso no existe devuelve null en vez de explotar.
    private Session buscarSesion() {
        try {
            InitialContext contexto = new InitialContext();
            return (Session) contexto.lookup(RECURSO_JNDI);
        } catch (NamingException e) {
            LOG.fine(() -> "No hay recurso de correo " + RECURSO_JNDI + ": se usa modo simulado.");
            return null;
        } catch (ClassCastException e) {
            LOG.log(Level.WARNING, "El recurso " + RECURSO_JNDI + " existe pero no es una jakarta.mail.Session.", e);
            return null;
        }
    }

    private void registrarSimulado(MensajeCorreo mensaje) {
        LOG.info(() -> """
                [CORREO SIMULADO -- no se envio nada]
                Para:   %s
                Asunto: %s
                %s""".formatted(
                String.join(", ", mensaje.destinatarios()),
                mensaje.asunto(),
                mensaje.cuerpo()));
    }
}
