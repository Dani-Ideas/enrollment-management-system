package org.example.estaticos.rest;

import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.example.estaticos.mapper.CatDocumentoMapper;
import org.example.estaticos.repository.CatDocumentoRepository;

import static org.example.general.ApplicationConfig.Endpoints.CAT_DOCUMENTO;

/**
 * 🐯 El catalogo de documentos esperados. Solo lectura: las filas se cargan por script, como el
 * resto de los catalogos de este proyecto.
 *
 * Va por su propio endpoint y NO dentro de /v2/catalogos a proposito: ese bundle espeja
 * campo por campo lo que manda produccion (lstCatEstado, lstCatTipoPrueba, ...), y meterle
 * una clave que produccion no tiene romperia el espejo que permite compartir el frontend.
 *
 * Tampoco pasa por CatalogoImplantacionCache: esa cache se carga una vez al arrancar, y un
 * documento agregado despues no aparecería hasta el proximo redespliegue.
 */
@RequestScoped
@Path(CAT_DOCUMENTO)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class CatDocumentoController {
    @Inject
    private CatDocumentoRepository catDocumentoRepository;
    @Inject
    private CatDocumentoMapper catDocumentoMapper;

    @GET
    public Response listar() {
        return Response.ok(catDocumentoMapper.toDtoList(catDocumentoRepository.listarOrdenados())).build();
    }
}
