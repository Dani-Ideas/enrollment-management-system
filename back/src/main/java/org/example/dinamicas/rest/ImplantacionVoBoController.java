package org.example.dinamicas.rest;

import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.example.dinamicas.dto.ImplantacionVoBoRequestDto;
import org.example.dinamicas.service.ImplantacionVoBoService;

import static org.example.general.ApplicationConfig.Endpoints.SOLICITUDES_VOBO;

@RequestScoped
@Path(SOLICITUDES_VOBO)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ImplantacionVoBoController {
    @Inject
    private ImplantacionVoBoService implantacionVoBoService;

    @GET
    @Path("/{id}")
    public Response buscar(@PathParam("id") Long solicitudId) {
        return Response.ok(implantacionVoBoService.buscarPorSolicitud(solicitudId)).build();
    }

    @PUT
    @Path("/{id}")
    public Response guardar(@PathParam("id") Long solicitudId, @Valid ImplantacionVoBoRequestDto dto) {
        return Response.ok(implantacionVoBoService.guardar(solicitudId, dto)).build();
    }
}
