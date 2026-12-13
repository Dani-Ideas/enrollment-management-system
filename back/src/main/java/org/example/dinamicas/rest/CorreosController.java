package org.example.dinamicas.rest;

import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.example.comun.correo.CorreoPruebaDto;
import org.example.comun.correo.PruebaCorreoService;
import org.example.dinamicas.dto.NotificacionImplantacionDto;
import org.example.dinamicas.dto.NotificacionImplantacionRequestDto;
import org.example.dinamicas.service.NotificacionImplantacionService;

import static org.example.general.ApplicationConfig.Endpoints.CORREOS;

// 📧 El PUENTE entre el front y el envio de correo.
//
// Un EJB no tiene endpoints HTTP: por si solo, TransmisionService no es alcanzable desde el
// navegador. Este Controller es el unico que lo hace visible:
//
//   Front (axios) -> CorreosController -> NotificacionImplantacionService -> TransmisionService -> SMTP
//
// @RequestScoped + @Inject, no @EJB: Jersey resuelve @EJB solo dentro de su propio modulo
// (java:module) y los EJB de este proyecto viajan en el jar "ejb", no en el WAR -- con @EJB
// se inyectarian como null (ver CLAUDE.md, "EAR constraints").
//
// Es el equivalente de CorreosController de proyectoDebut, con dos diferencias:
//
//   - el path sale de ApplicationConfig.Endpoints y el endpoint SOLO existe si esta en
//     REGISTRO_ACTIVO: una clase con @Path que no pase por register() no se expone;
//   - no atrapa excepciones para armar un 500 a mano. Los mappers de general/ ya traducen
//     todo a ProblemDetails (RFC 9457), que es lo que mensajeDeError() del front lee. Un
//     try/catch aca devolveria un cuerpo con otra forma.
@RequestScoped
@Path(CORREOS)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class CorreosController {

    @Inject
    private NotificacionImplantacionService notificacionImplantacionService;

    @Inject
    private PruebaCorreoService pruebaCorreoService;

    // POST /api/v2/correos/implantacion
    //
    // Devuelve 200 cuando el correo salio; tambien cuando quedo en modo simulado, cuando
    // el envio esta apagado por configuracion y cuando no habia a quien mandarlo. Ninguno
    // de esos tres es un error de la peticion: el cuerpo los distingue (simulado, mensaje)
    // y la pantalla lo dice tal cual.
    //
    // 502 SOLO cuando el servidor de correo lo rechazo: el error es de un servicio de
    // afuera, no de la peticion, y asi el front lo separa de un 400 por datos malos.
    @POST
    @Path("/implantacion")
    public Response enviarNotificacionImplantacion(@Valid NotificacionImplantacionRequestDto request) {
        NotificacionImplantacionDto respuesta =
                notificacionImplantacionService.generarCorreoImplantacion(request);

        if (respuesta.fallo()) {
            return Response.status(Response.Status.BAD_GATEWAY).entity(respuesta).build();
        }
        return Response.ok(respuesta).build();
    }

    // ⭐ POST /v2/correos/prueba -- LA VERSION MINIMA.
    //
    // El front manda la señal y nada mas (el cuerpo puede ser {} ). El backend arma un
    // correo de asunto y texto FIJOS y se lo manda al propio remitente, sin plantillas,
    // sin solicitud y sin resolver destinatarios.
    //
    // Para que sirve: cuando el aviso de implantacion no llega, esto dice EN QUE MITAD
    // esta el problema. Si este correo llega, el canal (remitente, sesion, SMTP) funciona
    // y hay que mirar la pantalla, el texto o los destinatarios. Si tampoco llega, no vale
    // la pena revisar nada de eso: es el canal.
    //
    // Todo lo que pasa queda en el log de GlassFish con el prefijo [CORREO-PRUEBA].
    //
    // Mismo criterio de codigos que /implantacion: 502 solo si el SMTP lo rechazo.
    @POST
    @Path("/prueba")
    public Response enviarCorreoDePrueba(CorreoPruebaDto.Peticion peticion) {
        CorreoPruebaDto.Respuesta respuesta = pruebaCorreoService.enviarPrueba(
                peticion == null
                        ? new CorreoPruebaDto.Peticion(null, null, null, null)
                        : peticion);

        if (respuesta.fallo()) {
            return Response.status(Response.Status.BAD_GATEWAY).entity(respuesta).build();
        }
        return Response.ok(respuesta).build();
    }
}
