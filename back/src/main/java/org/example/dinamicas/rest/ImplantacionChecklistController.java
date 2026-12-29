package org.example.dinamicas.rest;

import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriInfo;
import org.example.dinamicas.dto.ImplantacionChecklistDto;
import org.example.dinamicas.dto.ImplantacionChecklistRequestDto;
import org.example.dinamicas.service.ImplantacionChecklistService;
import org.example.general.RespuestasRest;

import static org.example.general.ApplicationConfig.Endpoints.SOLICITUDES_CHECKLIST;

@RequestScoped
@Path(SOLICITUDES_CHECKLIST)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ImplantacionChecklistController {
    @Inject
    private ImplantacionChecklistService implantacionChecklistService;

    @GET
    @Path("/{id}")
    public Response buscar(@PathParam("id") Long id) {
        return Response.ok(implantacionChecklistService.consultaImplChecklistPorId(id)).build();
    }

    @POST
    public Response crear(@Valid ImplantacionChecklistRequestDto dto, @Context UriInfo uriInfo) {
        ImplantacionChecklistDto creado = implantacionChecklistService.crearImplChecklistPorId(dto);
        return RespuestasRest.creado(uriInfo, creado.id(), creado);
    }

    @PUT
    @Path("/{id}")
    public Response actualizar(@PathParam("id") Long id, @Valid ImplantacionChecklistRequestDto dto) {
        return Response.ok(implantacionChecklistService.actualizarImplChecklistPorId(id, dto)).build();
    }

    // ❗ ACA ESTABA @DELETE @Path("/{id}"). Se fue con el resto de los DELETE del proyecto.
    //    La pantalla solo deja quitar filas que todavia no se guardaron, asi que nadie lo
    //    llama. No reponerlo.
}
