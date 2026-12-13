package org.example.general;

import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import static org.example.general.ApplicationConfig.Endpoints.ENDPOINTS;

@Path(ENDPOINTS)
@Produces(MediaType.APPLICATION_JSON)
public class EndpointsController {
    @GET
    public Response listar() {
        return Response.ok(ApplicationConfig.listEndpoints()).build();
    }
}
