package org.example.general;

import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriInfo;

import java.net.URI;

public final class RespuestasRest {
    private RespuestasRest() {}

    public static Response creado(UriInfo uriInfo, Object id, Object entidad) {
        URI ubicacion = uriInfo.getAbsolutePathBuilder().path(String.valueOf(id)).build();
        return Response.created(ubicacion).entity(entidad).build();
    }

    public static Response creado(Object entidad) {
        return Response.status(Response.Status.CREATED).entity(entidad).build();
    }
}
