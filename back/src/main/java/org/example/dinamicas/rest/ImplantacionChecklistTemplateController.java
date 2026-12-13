package org.example.dinamicas.rest;

import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.example.dinamicas.dto.ImplantacionChecklistTemplateRequestDto;
import org.example.dinamicas.service.ImplantacionChecklistTemplateService;

import static org.example.general.ApplicationConfig.Endpoints.PLANTILLAS_CHECKLIST;

// 📋 PLANTILLAS DE CHECKLIST -- /plantillas-checklist, identificado por {arquitectura}/{nombre}.

@RequestScoped
@Path(PLANTILLAS_CHECKLIST)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ImplantacionChecklistTemplateController {
    @Inject
    private ImplantacionChecklistTemplateService implantacionChecklistTemplateService;

    @GET
    public Response listar() {
        return Response.ok(implantacionChecklistTemplateService.listar()).build();
    }

    @GET
    @Path("/{tipoArquitecturaId}/{nombre}")
    public Response buscar(@PathParam("tipoArquitecturaId") Long tipoArquitecturaId,
                           @PathParam("nombre") String nombre) {
        return Response.ok(implantacionChecklistTemplateService.buscar(tipoArquitecturaId, nombre)).build();
    }

    @POST
    public Response crear(@Valid ImplantacionChecklistTemplateRequestDto dto) {
        return Response.status(Response.Status.CREATED)
                .entity(implantacionChecklistTemplateService.crear(dto))
                .build();
    }

    @DELETE
    @Path("/{tipoArquitecturaId}/{nombre}")
    public Response eliminar(@PathParam("tipoArquitecturaId") Long tipoArquitecturaId,
                             @PathParam("nombre") String nombre) {
        implantacionChecklistTemplateService.eliminar(tipoArquitecturaId, nombre);
        return Response.noContent().build();
    }
}
