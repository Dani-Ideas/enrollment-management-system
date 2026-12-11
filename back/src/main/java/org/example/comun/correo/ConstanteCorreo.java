package org.example.comun.correo;

// 🔗 CONTRATO DE proyectoDebut -- los NOMBRES de la configuracion de correo.
//
// Es el espejo de ConstanteBD.CAT_PARAMETRO.CORREO del proyecto real. Alla cada constante
// es la CLAVE de una fila de la tabla de parametros (CAT_PARAMETRO) que ParametroService
// lee de la base; aca es el NOMBRE JNDI de un recurso de GlassFish que ParametrosCorreo
// busca en el servidor.
//
// Por que JNDI y no una tabla: este proyecto tiene 15 tablas y ninguna es de parametros
// (ver CLAUDE.md -- agregar una esta prohibido). Y, sobre todo, host/usuario/contrasena del
// SMTP no pueden quedar en el repositorio: en el dominio de GlassFish (domain.xml) estan
// fuera de git.
//
// Al copiar a proyectoDebut, esta clase es lo UNICO que se cambia de este paquete: se
// reemplazan los nombres JNDI por las claves de CAT_PARAMETRO y ParametrosCorreo por
// ParametroService. El resto (CorreoDto, TransmisionService, TransmisionServiceImpl) ya
// tiene la misma forma que alla.
//
// Los comandos asadmin que crean cada uno estan en DOCUMENTATION/correo-implantacion.md.
public final class ConstanteCorreo {

    private ConstanteCorreo() {}

    // El recurso JavaMail: host, puerto, usuario, contrasena y remitente del SMTP.
    // Equivale a SMTP_HOST_SERVER de alla, pero trae toda la configuracion junta.
    public static final String SESION_MAIL = "mail/proyectoDebut";

    // Remitente. Si no estan, se usa lo que diga el recurso JavaMail (--fromaddress queda
    // como la propiedad mail.from) y, en ultima instancia, REMITENTE_POR_DEFECTO.
    public static final String REMITENTE_CORREO = "correo/remitente";
    public static final String REMITENTE_NOMBRE = "correo/remitenteNombre";

    // 📧 Los avisos de implantacion: el trio TO / CC / HABILITADO, igual que
    // MENSAJERIA_*, MENSAJERIA_*_CC y MENSAJERIA_*_HABILITADO de alla.
    //
    // IMPLANTACION_DESTINATARIOS es la LISTA AUTORIZADA (separada por ";"): las unicas
    // direcciones a las que el endpoint acepta mandar, ademas de los responsables de la
    // propia solicitud. Sin ella, el front podria mandar el detalle de una implantacion a
    // cualquier direccion que escriba el usuario.
    public static final String IMPLANTACION_DESTINATARIOS = "correo/implantacionDestinatarios";
    public static final String IMPLANTACION_CC = "correo/implantacionCc";
    public static final String IMPLANTACION_HABILITADO = "correo/implantacionHabilitado";
}
