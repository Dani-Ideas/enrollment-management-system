package org.example.comun.correo;

public final class ConstanteCorreo {
    private ConstanteCorreo() {}

    public static final String SESION_MAIL = "mail/proyectoDebut";

    public static final String REMITENTE_CORREO = "correo/remitente";
    public static final String REMITENTE_NOMBRE = "correo/remitenteNombre";

    // 📧 Los avisos de implantacion: el trio TO / CC / HABILITADO, igual que MENSAJERIA_*,
    // MENSAJERIA_*_CC y MENSAJERIA_*_HABILITADO de alla.
    public static final String IMPLANTACION_DESTINATARIOS = "correo/implantacionDestinatarios";
    public static final String IMPLANTACION_CC = "correo/implantacionCc";
    public static final String IMPLANTACION_HABILITADO = "correo/implantacionHabilitado";
}
