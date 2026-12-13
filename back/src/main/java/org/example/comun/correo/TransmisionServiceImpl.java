package org.example.comun.correo;

import jakarta.activation.DataHandler;
import jakarta.ejb.Asynchronous;
import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import jakarta.mail.Address;
import jakarta.mail.Message;
import jakarta.mail.MessagingException;
import jakarta.mail.Multipart;
import jakarta.mail.Session;
import jakarta.mail.Transport;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeBodyPart;
import jakarta.mail.internet.MimeMessage;
import jakarta.mail.internet.MimeMultipart;
import jakarta.mail.util.ByteArrayDataSource;

import java.io.UnsupportedEncodingException;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.logging.Level;
import java.util.logging.Logger;

// COMO SE MANDA UN CORREO DESDE JAKARTA EE
// =======================================
//
// La aplicacion NO habla SMTP: no abre sockets, no guarda credenciales, no reintenta. Eso
// lo hace una implementacion de Jakarta Mail (en GlassFish 8 es angus-mail.jar, que ya
// viene en glassfish/modules/ -- por eso este proyecto NO agrega ninguna dependencia:
// jakarta.mail-api llega como "provided" dentro de jakarta.jakartaee-api).
//
// Son siempre los mismos cuatro pasos:
//
//   1. una jakarta.mail.Session, que lleva la configuracion del servidor de salida;
//   2. un MimeMessage construido sobre esa Session (remitente, destinatarios, asunto);
//   3. el contenido, como MimeMultipart: una parte para el cuerpo y una por adjunto;
//   4. Transport.send(mensaje).
//
// La Session se puede obtener de dos formas:
//
//   a) Session.getInstance(props) -- la configuracion va en el codigo. Es lo que hace
//      proyectoDebut: lee SMTP_HOST_SERVER de la base y arma props con mail.smtp.host.
//      Funciona, pero obliga a que host (y si hubiera, usuario y contrasena) salgan de
//      algun lugar de la aplicacion.
//   b) un RECURSO del servidor buscado por JNDI -- la configuracion vive en el dominio de
//      GlassFish, fuera del repositorio, y la aplicacion solo conoce el NOMBRE del recurso.
//
// Aca se usa (b), y (a) queda como respaldo: si no hay recurso pero el CorreoDto trae
// hostServer, se arma la Session a mano igual que alla. Asi este archivo sirve en los dos
// proyectos sin tocarlo.
//
// MODO SIMULADO
// =============
//
// Si no hay NI recurso NI hostServer, el correo no se pierde: queda completo en el log del
// servidor y el resultado vuelve con simulado=true. Es deliberado -- en desarrollo no hay
// SMTP, y se puede ver exactamente que se habria enviado antes de tener uno.
//
// Para pasar a envio real no se toca este archivo: alcanza con crear el recurso
// (los comandos asadmin estan en DOCUMENTATION/correo-implantacion.md).
@Stateless
public class TransmisionServiceImpl implements TransmisionService {

    private static final Logger LOG = Logger.getLogger(TransmisionServiceImpl.class.getName());

    // Remitente de ultimo recurso. Es el UNICO correo que vive en el codigo, y es un
    // placeholder a proposito: el remitente de verdad sale de --fromaddress del recurso de
    // GlassFish, y los destinatarios de MINIFORMRESP.CORREO. En git no queda ninguna
    // direccion real.
    private static final String REMITENTE_POR_DEFECTO = "correoEjemplo@correo.com";

    private static final String TEXTO_PLANO = "text/plain; charset=UTF-8";
    private static final String TEXTO_HTML = "text/html; charset=UTF-8";

    // Los adjuntos que se saben mandar, por extension. En proyectoDebut esto es una cadena
    // de if/else if dentro de setAdjunto(); como mapa dice lo mismo en un lugar y se amplia
    // agregando una linea.
    //
    // Una extension que no este en el mapa se SALTA con un aviso en el log. Es la misma
    // regla que alla (alla se saltaba en silencio, que es peor).
    private static final Map<String, String> TIPOS_MIME = Map.of(
            "pdf", "application/pdf",
            "txt", "text/plain",
            "csv", "text/csv",
            "xls", "application/vnd.ms-excel",
            "xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "doc", "application/msword",
            "docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");

    @Inject
    private ParametrosCorreo parametros;

    @Override
    public ResultadoCorreo enviarEmail(CorreoDto msj, String parametroHabilitado) {
        if (msj == null) {
            return ResultadoCorreo.sinDestinatarios();
        }

        // 1. La bandera primero: si el envio esta apagado no se arma nada ni se toca el
        //    SMTP. Mismo chequeo que enviarEmail() de proyectoDebut.
        // 📋 LOG: el servidor es el unico que ve el camino completo, asi que cada decision
        //    queda escrita con el prefijo [CORREO] y se sigue con
        //    `tail -f server.log | grep CORREO`.
        LOG.info(() -> "[CORREO] 1/5 pedido: asunto=\"" + msj.getAsunto() + "\""
                + " to=" + msj.getTo() + " cc=" + msj.getCc()
                + " bandera=" + parametroHabilitado);

        if (!parametros.consultaValorBoolean(parametroHabilitado, true)) {
            LOG.warning("[CORREO] 2/5 CORTADO: el envio esta deshabilitado por " + parametroHabilitado
                    + " (recurso JNDI booleano). Borra el recurso o ponelo en true para habilitarlo.");
            return ResultadoCorreo.deshabilitado();
        }
        LOG.info(() -> "[CORREO] 2/5 bandera " + parametroHabilitado + ": habilitado.");

        // 2. El remitente se completa ACA, no en quien redacta: es configuracion del
        //    servidor, no parte del mensaje. Va ANTES del chequeo de destinatarios porque
        //    el remitente es, justamente, el ultimo destinatario posible.
        completarRemitente(msj);
        LOG.info(() -> "[CORREO] 3/5 remitente: " + msj.getRemitenteCorreo()
                + " (" + msj.getRemitenteNombre() + ")");

        // 3. SIN DESTINATARIOS -> AUTOENVIO AL REMITENTE.
        //
        //    Un aviso que no sale no sirve de nada, y quedarse solo en el log obliga a ir
        //    a buscarlo al servidor. Cuando no hay a quien mandarlo -- responsables sin
        //    CORREO cargado, lista de la configuracion vacia, pantalla que no pidio
        //    nadie -- el mensaje se manda al propio remitente: el correo llega igual, con
        //    su plantilla y sus datos, a la unica direccion que el sistema SIEMPRE conoce.
        //
        //    Es tambien lo mas parecido a proyectoDebut que se puede hacer sin su tabla
        //    CAT_PARAMETRO: alla la lista nunca esta vacia porque es configuracion
        //    obligatoria; aca puede estarlo, y este es el piso.
        if (msj.sinDestinatarios()) {
            String remitente = msj.getRemitenteCorreo();
            if (remitente == null || remitente.isBlank()) {
                // Ni remitente hay: recien aca no queda nada que hacer.
                LOG.warning("[CORREO] 3/5 CORTADO: no hay destinatarios NI remitente ("
                        + ConstanteCorreo.REMITENTE_CORREO + "). El correo no sale.");
                return ResultadoCorreo.sinDestinatarios();
            }
            LOG.info(() -> "[CORREO] 3/5 sin destinatarios: AUTOENVIO al remitente " + remitente);
            msj.setTo(List.of(remitente));
        }

        Session sesion = obtenerSesion(msj);
        if (sesion == null) {
            LOG.warning("[CORREO] 4/5 SIN SESION: no existe el recurso " + ConstanteCorreo.SESION_MAIL
                    + " ni hay hostServer en el mensaje. El correo queda SIMULADO (completo en este log)."
                    + " Crealo con: asadmin create-javamail-resource ... " + ConstanteCorreo.SESION_MAIL);
            registrarSimulado(msj);
            return ResultadoCorreo.simulado(msj.todosLosDestinatarios(),
                    "No hay recurso de correo (" + ConstanteCorreo.SESION_MAIL + "): el mensaje quedo en el log.");
        }

        LOG.info(() -> "[CORREO] 4/5 sesion lista, hablando con el SMTP...");

        try {
            Transport.send(armarMensaje(sesion, msj));
            LOG.info(() -> "[CORREO] 5/5 ENVIADO a " + msj.todosLosDestinatarios()
                    + " | asunto=\"" + msj.getAsunto() + "\"");
            return ResultadoCorreo.enviado(msj.todosLosDestinatarios());

        } catch (MessagingException | UnsupportedEncodingException | RuntimeException e) {
            // Se loguea con el mensaje completo para poder reenviarlo a mano, y se
            // devuelve el fallo en vez de lanzarlo (ver ResultadoCorreo).
            LOG.log(Level.WARNING, "[CORREO] 5/5 RECHAZADO por el servidor de correo: "
                    + msj.getAsunto(), e);
            registrarSimulado(msj);
            return ResultadoCorreo.fallo(msj.todosLosDestinatarios(),
                    e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage());
        }
    }

    @Override
    @Asynchronous
    public void enviarEnSegundoPlano(CorreoDto msj, String parametroHabilitado) {
        // La llamada a enviarEmail() de aca es interna (no pasa por el proxy del EJB), asi
        // que NO se vuelve a aplicar @Asynchronous: ya estamos en el hilo asincrono.
        //
        // No se propaga nada: este metodo corre fuera de la transaccion y del hilo de quien
        // lo llamo, y un SMTP caido no puede dejar sin crear la solicitud. El fallo queda
        // en el log con el correo completo.
        ResultadoCorreo resultado = enviarEmail(msj, parametroHabilitado);
        if (!resultado.enviado()) {
            LOG.warning(() -> "Aviso no enviado (" + resultado.detalle() + "): " + msj.getAsunto());
        }
    }

    // ------------------------------------------------------------------------
    // La Session
    // ------------------------------------------------------------------------

    private Session obtenerSesion(CorreoDto msj) {
        Session delRecurso = parametros.sesion();
        if (delRecurso != null) {
            return delRecurso;
        }
        // Respaldo estilo proyectoDebut: host en el propio mensaje. Sin autenticacion --
        // si el SMTP la pide, hay que usar el recurso.
        String host = msj.getHostServer();
        if (host == null || host.isBlank()) {
            return null;
        }
        java.util.Properties props = new java.util.Properties();
        props.put("mail.smtp.host", host);
        return Session.getInstance(props, null);
    }

    private void completarRemitente(CorreoDto msj) {
        if (msj.getRemitenteCorreo() == null || msj.getRemitenteCorreo().isBlank()) {
            String configurado = parametros.consultaValorString(ConstanteCorreo.REMITENTE_CORREO);
            msj.setRemitenteCorreo(configurado);
        }
        if (msj.getRemitenteNombre() == null || msj.getRemitenteNombre().isBlank()) {
            msj.setRemitenteNombre(parametros.consultaValorString(ConstanteCorreo.REMITENTE_NOMBRE));
        }
    }

    // ------------------------------------------------------------------------
    // El MimeMessage
    // ------------------------------------------------------------------------

    private MimeMessage armarMensaje(Session sesion, CorreoDto msj)
            throws MessagingException, UnsupportedEncodingException {

        MimeMessage mime = new MimeMessage(sesion);

        // UTF-8 explicito en asunto y cuerpo: sin esto los acentos y la "ñ" de
        // "implantación" llegan como basura a varios clientes de correo.
        mime.setSubject(msj.getAsunto() == null ? "" : msj.getAsunto(), "UTF-8");
        mime.setSentDate(new Date());

        // El remitente: lo que diga el mensaje, si no lo que diga el recurso
        // (--fromaddress queda como la propiedad mail.from), y si no el placeholder.
        String remitente = msj.getRemitenteCorreo();
        if (remitente == null || remitente.isBlank()) {
            remitente = sesion.getProperty("mail.from");
        }
        if (remitente == null || remitente.isBlank()) {
            remitente = REMITENTE_POR_DEFECTO;
        }
        String nombre = msj.getRemitenteNombre();
        mime.setFrom(nombre == null || nombre.isBlank()
                ? new InternetAddress(remitente)
                : new InternetAddress(remitente, nombre, "UTF-8"));
        mime.setReplyTo(InternetAddress.parse(remitente, false));

        agregarDestinatarios(mime, Message.RecipientType.TO, msj.getTo());
        agregarDestinatarios(mime, Message.RecipientType.CC, msj.getCc());
        agregarDestinatarios(mime, Message.RecipientType.BCC, msj.getCco());

        // El cuerpo va como parte de un multipart incluso cuando no hay adjuntos: es una
        // sola forma de armarlo y agregar un adjunto despues no cambia nada.
        MimeBodyPart cuerpo = new MimeBodyPart();
        cuerpo.setContent(msj.getCuerpoMensaje() == null ? "" : msj.getCuerpoMensaje(),
                msj.isHtml() ? TEXTO_HTML : TEXTO_PLANO);

        MimeMultipart multipart = new MimeMultipart();
        multipart.addBodyPart(cuerpo);
        agregarAdjuntos(multipart, msj.getArchivos());

        mime.setContent(multipart);
        return mime;
    }

    // Una direccion invalida NO tira abajo el correo entero: se saltea con un aviso y el
    // resto sale. Misma decision que appendRecipients() de proyectoDebut, y es la correcta
    // aca: los destinatarios salen de la base y uno mal escrito no puede silenciar el aviso
    // para los otros dos responsables.
    private void agregarDestinatarios(MimeMessage mime, Message.RecipientType tipo, List<String> direcciones)
            throws MessagingException {

        if (direcciones == null || direcciones.isEmpty()) {
            return;
        }
        List<Address> validas = new ArrayList<>();
        for (String direccion : direcciones) {
            if (direccion == null || direccion.isBlank()) {
                continue;
            }
            try {
                validas.add(new InternetAddress(direccion.trim(), false));
            } catch (MessagingException e) {
                LOG.warning(() -> "Direccion de correo invalida, se omite: " + direccion);
            }
        }
        if (!validas.isEmpty()) {
            mime.setRecipients(tipo, validas.toArray(new Address[0]));
        }
    }

    private void agregarAdjuntos(Multipart multipart, List<ArchivoAdjuntoDto> archivos)
            throws MessagingException {

        if (archivos == null || archivos.isEmpty()) {
            return;
        }
        for (ArchivoAdjuntoDto archivo : archivos) {
            if (archivo == null || archivo.contenido() == null || archivo.extension() == null) {
                continue;
            }
            String tipo = TIPOS_MIME.get(archivo.extension().toLowerCase());
            if (tipo == null) {
                LOG.warning(() -> "Extension no soportada para adjuntar, se omite: " + archivo.extension());
                continue;
            }
            MimeBodyPart parte = new MimeBodyPart();
            parte.setDataHandler(new DataHandler(new ByteArrayDataSource(archivo.contenido(), tipo)));
            parte.setFileName(archivo.nombre() + "." + archivo.extension());
            multipart.addBodyPart(parte);
        }
    }

    // El correo completo en el log: a quien, con que asunto y con que cuerpo. Es lo que
    // hace de "bandeja de salida" mientras no hay SMTP.
    private void registrarSimulado(CorreoDto msj) {
        LOG.info(() -> """
                [CORREO SIMULADO -- no salio a la red]
                De:     %s
                Para:   %s
                CC:     %s
                Asunto: %s
                %s""".formatted(
                msj.getRemitenteCorreo() == null ? REMITENTE_POR_DEFECTO : msj.getRemitenteCorreo(),
                String.join(", ", msj.getTo() == null ? List.of() : msj.getTo()),
                String.join(", ", msj.getCc() == null ? List.of() : msj.getCc()),
                msj.getAsunto(),
                msj.getCuerpoMensaje()));
    }
}
