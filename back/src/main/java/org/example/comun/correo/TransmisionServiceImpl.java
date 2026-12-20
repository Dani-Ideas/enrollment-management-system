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

@Stateless
public class TransmisionServiceImpl implements TransmisionService {
    private static final Logger LOG = Logger.getLogger(TransmisionServiceImpl.class.getName());

    private static final String REMITENTE_POR_DEFECTO = "correoEjemplo@correo.com";

    private static final String TEXTO_PLANO = "text/plain; charset=UTF-8";
    private static final String TEXTO_HTML = "text/html; charset=UTF-8";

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

        // 1.
        LOG.info(() -> "[CORREO] 1/5 pedido: asunto=\"" + msj.getAsunto() + "\""
                + " to=" + msj.getTo() + " cc=" + msj.getCc()
                + " bandera=" + parametroHabilitado);

        if (!parametros.consultaValorBoolean(parametroHabilitado, true)) {
            LOG.warning("[CORREO] 2/5 CORTADO: el envio esta deshabilitado por " + parametroHabilitado
                    + " (recurso JNDI booleano). Borra el recurso o ponelo en true para habilitarlo.");
            return ResultadoCorreo.deshabilitado();
        }
        LOG.info(() -> "[CORREO] 2/5 bandera " + parametroHabilitado + ": habilitado.");

        completarRemitente(msj);
        LOG.info(() -> "[CORREO] 3/5 remitente: " + msj.getRemitenteCorreo()
                + " (" + msj.getRemitenteNombre() + ")");

        if (msj.sinDestinatarios()) {
            String remitente = msj.getRemitenteCorreo();
            if (remitente == null || remitente.isBlank()) {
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
        ResultadoCorreo resultado = enviarEmail(msj, parametroHabilitado);
        if (!resultado.enviado()) {
            LOG.warning(() -> "Aviso no enviado (" + resultado.detalle() + "): " + msj.getAsunto());
        }
    }

    private Session obtenerSesion(CorreoDto msj) {
        Session delRecurso = parametros.sesion();
        if (delRecurso != null) {
            return delRecurso;
        }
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

    private MimeMessage armarMensaje(Session sesion, CorreoDto msj)
            throws MessagingException, UnsupportedEncodingException {
        MimeMessage mime = new MimeMessage(sesion);

        mime.setSubject(msj.getAsunto() == null ? "" : msj.getAsunto(), "UTF-8");
        mime.setSentDate(new Date());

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

        MimeBodyPart cuerpo = new MimeBodyPart();
        cuerpo.setContent(msj.getCuerpoMensaje() == null ? "" : msj.getCuerpoMensaje(),
                msj.isHtml() ? TEXTO_HTML : TEXTO_PLANO);

        MimeMultipart multipart = new MimeMultipart();
        multipart.addBodyPart(cuerpo);
        agregarAdjuntos(multipart, msj.getArchivos());

        mime.setContent(multipart);
        return mime;
    }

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
