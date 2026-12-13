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
import org.example.dinamicas.dto.ImplantacionDocumentoRequestDto;
import org.example.dinamicas.service.ImplantacionDocumentoService;

import static org.example.general.ApplicationConfig.Endpoints.SOLICITUDES_DOCUMENTO;

@RequestScoped
@Path(SOLICITUDES_DOCUMENTO)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ImplantacionDocumentoController {
    @Inject
    private ImplantacionDocumentoService implantacionDocumentoService;

    @GET
    @Path("/{id}")
    public Response buscar(@PathParam("id") Long solicitudId) {
        return Response.ok(implantacionDocumentoService.buscarPorSolicitud(solicitudId)).build();
    }

    @PUT
    @Path("/{id}")
    public Response guardar(@PathParam("id") Long solicitudId, @Valid ImplantacionDocumentoRequestDto dto) {
        return Response.ok(implantacionDocumentoService.guardar(solicitudId, dto)).build();
    }
}
