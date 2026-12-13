package org.example.general;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.ElementKind;
import jakarta.validation.Path;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriInfo;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Provider
public class ValidationExceptionMapper implements ExceptionMapper<ConstraintViolationException> {
    @Context
    private UriInfo uriInfo;

    @Override
    public Response toResponse(ConstraintViolationException exception) {
        Map<String, String> errores = new LinkedHashMap<>();
        exception.getConstraintViolations().forEach(v -> errores.put(campo(v), v.getMessage()));
        return ProblemDetails.respuesta(Response.Status.BAD_REQUEST,
                "La peticion tiene campos invalidos.", errores, uriInfo);
    }

    private static String campo(ConstraintViolation<?> violacion) {
        List<String> partes = new ArrayList<>();
        for (Path.Node nodo : violacion.getPropertyPath()) {
            if (nodo.getKind() != ElementKind.METHOD) {
                partes.add(nodo.toString());
            }
        }
        if (partes.size() > 1) {
            partes.remove(0);
        }
        return partes.stream().collect(Collectors.joining("."));
    }
}
