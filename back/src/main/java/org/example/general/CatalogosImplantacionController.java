package org.example.general;

import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.example.estaticos.service.CatalogoImplantacionCache;

import static org.example.general.ApplicationConfig.Endpoints.CATALOGOS_IMPLANTACION;

@RequestScoped
@Path(CATALOGOS_IMPLANTACION)
@Produces(MediaType.APPLICATION_JSON)
public class CatalogosImplantacionController {
    @Inject
    private CatalogoImplantacionCache catalogoImplantacionCache;

    @GET
    public Response tablas() {
        return Response.ok(catalogoImplantacionCache.tablasImplantacion()).build();
    }
}
