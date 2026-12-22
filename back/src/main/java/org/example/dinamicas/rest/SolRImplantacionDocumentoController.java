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
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.example.dinamicas.dto.ConfirmarImportacionRequestDto;
import org.example.dinamicas.dto.SolRImplantacionDocumentoRequestDto;
import org.example.dinamicas.dto.ImportarDocumentosWordRequestDto;
import org.example.dinamicas.service.SolRImplantacionDocumentoService;

import static org.example.general.ApplicationConfig.Endpoints.SOLICITUDES_DOCUMENTO_IMPORTACION;

/**
 * 🐯 SOL_R_IMPLANTACION_DOCUMENTO: la grilla de documentos que entro desde el Word.
 *
 * NO es el panel IMPL_DOCUMENTO (ese tiene su propio controller y es el 1:1 con `completo` y
 * `comentario`). Comparten la palabra "documento" y nada mas.
 *
 * LA IMPORTACION SON DOS LLAMADAS:
 *
 *   POST /previsualizar  -> sube el .docx, devuelve las filas leidas. NO GUARDA NADA.
 * 📍 POST /confirmar      -> manda las filas ya verificadas por el usuario. Recien aca escribe.
 *
 * El .docx no se guarda en ningun momento: solo se le sacan los datos.
 */
@RequestScoped
@Path(SOLICITUDES_DOCUMENTO_IMPORTACION)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class SolRImplantacionDocumentoController {
    @Inject
    private SolRImplantacionDocumentoService solRImplantacionDocumentoService;

    /** Lo que la solicitud ya tiene importado. El id es el de la SOLICITUD. */
    @GET
    @Path("/{id}")
    public Response listar(@PathParam("id") Long solicitudId) {
        return Response.ok(solRImplantacionDocumentoService.listarPorSolicitud(solicitudId)).build();
    }

    /**
     * PASO 1. Lee la tabla del .docx y devuelve lo que chupo, sin tocar la base.
     *
     * Es POST aunque no escriba: manda un cuerpo grande (el archivo en base64) y no es
     * cacheable, asi que GET no sirve.
     */
    @POST
    @Path("/previsualizar")
    public Response previsualizar(@Valid ImportarDocumentosWordRequestDto dto) {
        return Response.ok(solRImplantacionDocumentoService.previsualizar(dto)).build();
    }

    /** PASO 2. Guarda las filas que el usuario verifico. */
    @POST
    @Path("/confirmar")
    public Response confirmar(@Valid ConfirmarImportacionRequestDto dto) {
        return Response.ok(solRImplantacionDocumentoService.confirmar(dto)).build();
    }

    /** Upsert de UNA fila, para corregir algo despues de haber importado. */
    @PUT
    public Response guardar(@Valid SolRImplantacionDocumentoRequestDto dto) {
        return Response.ok(solRImplantacionDocumentoService.guardar(dto)).build();
    }
}
