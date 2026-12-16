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
import org.example.dinamicas.dto.ImplantacionAvisoVersionUpdateDto;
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

    /**
     * PUT /v2/solicitudesImplAvisoVersiones -- SIN id en la ruta: va en el cuerpo.
     *
     * ❗ ESTO CAMBIO, y acá el espejo es verificable: en produccion el front llama
     *    actualizarAvisoVersiones(solicitud) con {id, reporte} en el cuerpo contra la ruta
     *    sin id. El @Path("/{id}") que habia aca era invencion de este repo.
     */
    @PUT
    public Response guardar(@Valid ImplantacionAvisoVersionUpdateDto dto) {
        ImplantacionAvisoVersionRequestDto cuerpo =
                new ImplantacionAvisoVersionRequestDto(dto.reporte());
        return Response.ok(implantacionAvisoVersionService.guardar(dto.id(), cuerpo)).build();
    }
}
