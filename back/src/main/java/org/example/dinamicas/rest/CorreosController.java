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
@RequestScoped
@Path(CORREOS)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class CorreosController {
    @Inject
    private NotificacionImplantacionService notificacionImplantacionService;

    @Inject
    private PruebaCorreoService pruebaCorreoService;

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
