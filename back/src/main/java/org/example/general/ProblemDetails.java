package org.example.general;

import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriInfo;

import java.util.Map;

public record ProblemDetails(
        String title,
        int status,
        String detail,
        String instance,
        Map<String, String> errores
) {
    public static final String MEDIA_TYPE = "application/problem+json";

    public static final Response.StatusType UNPROCESSABLE_CONTENT = new Response.StatusType() {
        @Override
        public int getStatusCode() {
            return 422;
        }

        @Override
        public Response.Status.Family getFamily() {
            return Response.Status.Family.CLIENT_ERROR;
        }

        @Override
        public String getReasonPhrase() {
            return "Unprocessable Content";
        }
    };

    public static Response respuesta(Response.StatusType status, String detail, UriInfo uriInfo) {
        return respuesta(status, detail, null, uriInfo);
    }

    public static Response respuesta(Response.StatusType status, String detail,
                                     Map<String, String> errores, UriInfo uriInfo) {
        ProblemDetails cuerpo = new ProblemDetails(
                status.getReasonPhrase(),
                status.getStatusCode(),
                detail,
                uriInfo.getRequestUri().getPath(),
                errores
        );
        return Response.status(status).type(MEDIA_TYPE).entity(cuerpo).build();
    }
}
