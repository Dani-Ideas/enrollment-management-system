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
import org.example.dinamicas.dto.SolNImplantacionResultadoDto;
import org.example.dinamicas.dto.SolNImplantacionResultadoRequestDto;
import org.example.dinamicas.service.SolNImplantacionResultadoService;
import org.example.general.RespuestasRest;

import static org.example.general.ApplicationConfig.Endpoints.SOLICITUDES_RESULTADO;

@RequestScoped
@Path(SOLICITUDES_RESULTADO)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class SolNImplantacionResultadoController {
    @Inject
    private SolNImplantacionResultadoService solNImplantacionResultadoService;

    /**
     * El {id} es el de la SOLICITUD, no el de la fila, y devuelve la lista entera.
     * Es lo que ya declaraba getImplResultados() en el client del front.
     */
    @GET
    @Path("/{id}")
    public Response listarPorSolicitud(@PathParam("id") Long id) {
        return Response.ok(solNImplantacionResultadoService.listarPorSolicitud(id)).build();
    }

    @POST
    public Response registrar(@Valid SolNImplantacionResultadoRequestDto dto, @Context UriInfo uriInfo) {
        SolNImplantacionResultadoDto creado = solNImplantacionResultadoService.registrar(dto);
        return RespuestasRest.creado(uriInfo, creado.id(), creado);
    }

    /** Aca el {id} SI es el de la fila del historial, y solo corrige el comentario. */
    @PUT
    @Path("/{id}")
    public Response actualizar(@PathParam("id") Long id, @Valid SolNImplantacionResultadoRequestDto dto) {
        return Response.ok(solNImplantacionResultadoService.actualizarComentario(id, dto)).build();
    }
}
