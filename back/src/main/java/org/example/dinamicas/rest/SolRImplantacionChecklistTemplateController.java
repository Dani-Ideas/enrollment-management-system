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
import org.example.dinamicas.dto.SolRImplantacionChecklistTemplateRequestDto;
import org.example.dinamicas.service.SolRImplantacionChecklistTemplateService;

import static org.example.general.ApplicationConfig.Endpoints.PLANTILLAS_CHECKLIST;

// 📋 PLANTILLAS DE CHECKLIST -- /solicitudesImplChecklistTemplates.
//
// ⭐ GET /{id} devuelve UNA FILA, que es lo que hace el endpoint real
//    (fetchSolNImplChecklistTemplPorId en el client de proyectoDebut).
//    /etapa/{id} es el agregado que la pantalla necesita para ofrecer la plantilla entera;
//    no existe alla. No chocan: "etapa" no parsea como Long, y ademas tiene dos segmentos.

@RequestScoped
@Path(PLANTILLAS_CHECKLIST)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class SolRImplantacionChecklistTemplateController {
    @Inject
    private SolRImplantacionChecklistTemplateService solRImplantacionChecklistTemplateService;

    @GET
    public Response listar() {
        return Response.ok(solRImplantacionChecklistTemplateService.listar()).build();
    }

    @GET
    @Path("/{id}")
    public Response buscar(@PathParam("id") Integer id) {
        return Response.ok(solRImplantacionChecklistTemplateService.buscar(id)).build();
    }

    @GET
    @Path("/etapa/{idEtapaImplantacion}")
    public Response buscarPorEtapa(@PathParam("idEtapaImplantacion") Long idEtapaImplantacion) {
        return Response.ok(solRImplantacionChecklistTemplateService.buscarPorEtapa(idEtapaImplantacion)).build();
    }

    @POST
    public Response crear(@Valid SolRImplantacionChecklistTemplateRequestDto dto) {
        return Response.status(Response.Status.CREATED)
                .entity(solRImplantacionChecklistTemplateService.crear(dto))
                .build();
    }

    @DELETE
    @Path("/{id}")
    public Response eliminar(@PathParam("id") Integer id) {
        solRImplantacionChecklistTemplateService.eliminar(id);
        return Response.noContent().build();
    }
}
