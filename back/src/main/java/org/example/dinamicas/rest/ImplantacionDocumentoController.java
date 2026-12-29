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
import org.example.dinamicas.dto.ImplantacionDocumentoUpdateDto;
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

    /**
     * PUT /v2/solicitudesNImplDocumento -- SIN id en la ruta: va en el cuerpo.
     *
     * ❗ ESTO CAMBIO. Antes era @PUT @Path("/{id}") con el id de la solicitud colgado de la
     *    URL. Es mas REST, pero rompia el espejo con produccion, donde los paneles son
     *    recursos de primer nivel y el id viaja en el cuerpo (ver ApplicationConfig.Endpoints).
     *    El front de los dos repos tiene que ser el mismo archivo, asi que manda produccion.
     *
     *    El service sigue recibiendo el id aparte: es el controller el que desarma el cuerpo.
     */
    @PUT
    public Response guardar(@Valid ImplantacionDocumentoUpdateDto dto) {
        ImplantacionDocumentoRequestDto cuerpo =
                new ImplantacionDocumentoRequestDto(dto.completo(), dto.comentario());
        return Response.ok(implantacionDocumentoService
                .actualizarSolNImplantacionDocumentoPorImplantacion(dto.id(), cuerpo))
                .build();
    }
}
