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
import org.example.dinamicas.dto.ImplantacionAvisoVersionRequestDto;
import org.example.dinamicas.service.ImplantacionAvisoVersionService;

import static org.example.general.ApplicationConfig.Endpoints.SOLICITUDES_AVISO_VERSIONES;

@RequestScoped
@Path(SOLICITUDES_AVISO_VERSIONES)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ImplantacionAvisoVersionController {
    @Inject
    private ImplantacionAvisoVersionService implantacionAvisoVersionService;

    @GET
    @Path("/{id}")
    public Response buscar(@PathParam("id") Long solicitudId) {
        return Response.ok(implantacionAvisoVersionService.buscarPorSolicitud(solicitudId)).build();
    }

    @PUT
    @Path("/{id}")
    public Response guardar(@PathParam("id") Long solicitudId, @Valid ImplantacionAvisoVersionRequestDto dto) {
        return Response.ok(implantacionAvisoVersionService.guardar(solicitudId, dto)).build();
    }
}
