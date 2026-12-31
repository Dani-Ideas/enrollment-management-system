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
// 💸 GET / trae TODO agrupado por etapa en UNA sola llamada: es lo que rellena el checklist de
//    golpe sin pedir etapa por etapa, que serian N llamadas.
//
// Las rutas siguen la PK real (id + orden):
//   GET /              -> listarTodos()        todo, agrupado por etapa
//   GET /{id}          -> listarPorTemplate()  las filas que comparten un id
//   GET /{id}/{orden}  -> obtenerPorId()       UNA fila, por la clave entera
//   GET /etapa/{id}    -> buscarPorEtapa()     el agregado de una etapa (no existe alla)
//
// No chocan: "etapa" no parsea como Integer, y Jersey prefiere el segmento literal sobre el
// template cuando los dos tienen dos segmentos.

@RequestScoped
@Path(PLANTILLAS_CHECKLIST)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class SolRImplantacionChecklistTemplateController {
    @Inject
    private SolRImplantacionChecklistTemplateService solRImplantacionChecklistTemplateService;

    @GET
    public Response listarTodos() {
        return Response.ok(solRImplantacionChecklistTemplateService.listarTodos()).build();
    }

    @GET
    @Path("/{id}")
    public Response listarPorTemplate(@PathParam("id") Integer id) {
        return Response.ok(solRImplantacionChecklistTemplateService.listarPorTemplate(id)).build();
    }

    @GET
    @Path("/{id}/{orden}")
    public Response obtenerPorId(@PathParam("id") Integer id, @PathParam("orden") Integer orden) {
        return Response.ok(solRImplantacionChecklistTemplateService.obtenerPorId(id, orden)).build();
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
    @Path("/{id}/{orden}")
    public Response eliminar(@PathParam("id") Integer id, @PathParam("orden") Integer orden) {
        solRImplantacionChecklistTemplateService.eliminar(id, orden);
        return Response.noContent().build();
    }
}
