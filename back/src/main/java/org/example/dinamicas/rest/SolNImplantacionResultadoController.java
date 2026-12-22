package org.example.dinamicas.rest;

import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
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

/**
 * Metodos con los nombres de proyectoDebut. Lo unico que no se puede copiar es la inyeccion:
 * alla es @EJB y aca tiene que ser @Inject, porque Jersey resuelve @EJB solo dentro de su
 * propio modulo y estos EJB van en el jar `ejb`, no en el WAR -- quedarian en null.
 */
@RequestScoped
@Path(SOLICITUDES_RESULTADO)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class SolNImplantacionResultadoController {
    @Inject
    private SolNImplantacionResultadoService solNImplantacionResultadoService;

    /** GET /api/v2/solicitudesImplResultado/{id} -- el {id} es el de la SOLICITUD. */
    @GET
    @Path("/{id}")
    public Response consultarImplantacionResultadoPorId(@PathParam("id") @NotNull Long id) {
        return Response.ok(solNImplantacionResultadoService.consultaImplResultadosPorId(id)).build();
    }

    /** POST /api/v2/solicitudesImplResultado */
    @POST
    public Response crearImplantacionResultado(@Valid SolNImplantacionResultadoRequestDto dto,
                                              @Context UriInfo uriInfo) {
        SolNImplantacionResultadoDto creado = solNImplantacionResultadoService.crearImplResultados(dto);
        return RespuestasRest.creado(uriInfo, creado.id(), creado);
    }

    /** PUT /api/v2/solicitudesImplResultado/{id} -- aca el {id} SI es el de la fila. */
    @PUT
    @Path("/{id}")
    public Response actualizarImplantacionResultadoPorId(@PathParam("id") @NotNull Long id,
                                                         @Valid SolNImplantacionResultadoRequestDto dto) {
        return Response.ok(
                solNImplantacionResultadoService.actualizarImplResultadosPorId(id, dto)).build();
    }
}
