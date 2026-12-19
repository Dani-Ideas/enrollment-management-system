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
import org.example.dinamicas.dto.ImplantacionConComponentesDto;
import org.example.dinamicas.dto.ImplantacionConComponentesRequestDto;
import org.example.dinamicas.service.SolNImplantacionService;
import org.example.general.RespuestasRest;

import static org.example.general.ApplicationConfig.Endpoints.SOLICITUDES;

@RequestScoped
@Path(SOLICITUDES)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class SolNImplantacionController {
    @Inject
    private SolNImplantacionService solNImplantacionService;

    @GET
    public Response listar() {
        return Response.ok(solNImplantacionService.listar()).build();
    }

    @GET
    @Path("/{id}")
    public Response buscar(@PathParam("id") Long id) {
        return Response.ok(solNImplantacionService.buscarPorId(id)).build();
    }

    @GET
    @Path("/{id}/detalle")
    public Response buscarDetalle(@PathParam("id") Long id) {
        return Response.ok(solNImplantacionService.buscarConComponentes(id)).build();
    }

    @GET
    @Path("/{id}/verificar")
    public Response consultarVerificacion(@PathParam("id") Long id) {
        return Response.ok(solNImplantacionService.consultar(id)).build();
    }

    @POST
    public Response crear(@Valid ImplantacionConComponentesRequestDto dto, @Context UriInfo uriInfo) {
        ImplantacionConComponentesDto creada = solNImplantacionService.crear(dto);
        return RespuestasRest.creado(uriInfo, creada.implantacion().idImplantacion(), creada);
    }

    @PUT
    @Path("/{id}")
    public Response actualizar(@PathParam("id") Long id, @Valid ImplantacionConComponentesRequestDto dto) {
        return Response.ok(solNImplantacionService.actualizar(id, dto)).build();
    }
}
