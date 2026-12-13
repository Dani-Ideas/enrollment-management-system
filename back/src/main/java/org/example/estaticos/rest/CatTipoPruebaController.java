package org.example.estaticos.rest;

import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.example.estaticos.service.CatalogoImplantacionCache;

import static org.example.general.ApplicationConfig.Endpoints.TIPOS_PRUEBA;

@RequestScoped
@Path(TIPOS_PRUEBA)
@Produces(MediaType.APPLICATION_JSON)
public class CatTipoPruebaController {
    @Inject
    private CatalogoImplantacionCache catalogoImplantacionCache;

    @GET
    public Response listar() {
        return Response.ok(catalogoImplantacionCache.listarTiposPrueba()).build();
    }
}
