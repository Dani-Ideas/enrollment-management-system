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
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.example.dinamicas.dto.PlantillaDocumentoWordDto;
import org.example.dinamicas.dto.PlantillaDocumentoWordRequestDto;
import org.example.dinamicas.service.PlantillaDocumentoWordService;

import static org.example.general.ApplicationConfig.Endpoints.PLANTILLA_DOCUMENTO_WORD;

/**
 * La plantilla .docx en blanco: la que el usuario se baja, llena y despues importa.
 *
 * Este es el UNICO Word que vive en base. El documento lleno que el usuario sube para
 * importar no se guarda: de el solo se extraen los datos.
 *
 * ⚠️ ES ESTATICA: no se arma desde CAT_DOCUMENTO. Si el catalogo cambia, el admin rehace el
 *    .docx y lo vuelve a subir por el PUT de abajo. Ver PlantillaDocumentoWordEty.
 */
@RequestScoped
@Path(PLANTILLA_DOCUMENTO_WORD)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class PlantillaDocumentoWordController {
    private static final String TIPO_DOCX =
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    @Inject
    private PlantillaDocumentoWordService plantillaService;

    /** Los metadatos de la plantilla vigente. Devuelve 204 si todavia no hay ninguna. */
    @GET
    public Response vigente() {
        PlantillaDocumentoWordDto vigente = plantillaService.vigenteONulo();
        return vigente == null ? Response.noContent().build() : Response.ok(vigente).build();
    }

    /**
     * La descarga. Devuelve los bytes del .docx con el Content-Disposition puesto, asi el
     * navegador lo baja como archivo en vez de intentar mostrarlo.
     */
    @GET
    @Path("/{id}/archivo")
    @Produces(TIPO_DOCX)
    public Response descargar(@PathParam("id") Long id) {
        PlantillaDocumentoWordDto meta = plantillaService.vigenteONulo();
        String nombre = meta != null && meta.id().equals(id)
                ? meta.nombreArchivo()
                : "plantilla-documentos.docx";
        return Response.ok(plantillaService.archivoDe(id), TIPO_DOCX)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + nombre + "\"")
                .build();
    }

    /**
     * Sube una plantilla y la deja vigente. Es PUT y no POST porque la plantilla vigente es
     * una sola: subir otra reemplaza a la anterior (que queda inactiva, no borrada).
     */
    @PUT
    public Response guardar(@Valid PlantillaDocumentoWordRequestDto dto) {
        return Response.ok(plantillaService.guardar(dto)).build();
    }
}
