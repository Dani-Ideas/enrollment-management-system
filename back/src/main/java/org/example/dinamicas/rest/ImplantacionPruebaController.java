package org.example.dinamicas.rest;

import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.example.dinamicas.dto.ImplantacionPruebaRequestDto;
import org.example.dinamicas.service.ImplantacionPruebaService;

import static org.example.general.ApplicationConfig.Endpoints.SOLICITUDES_PRUEBAS;

/**
 * 🧪 IMPL_PRUEBAS. UN solo metodo, y el id NO va en la URL.
 *
 * ❗ ACA HABIA cuatro: GET /{id}, POST, PUT /{id} y DELETE /{id}, los cuatro contra la PK
 *    sustituta ID_IMPLANTACION_PRUEBA. Esa columna no existe: la clave de la tabla es
 *    (ID_IMPLANTACION, ID_TIPO_PRUEBA), compuesta, y viaja entera en el cuerpo -- que es
 *    ademas como manda los paneles el contrato de produccion.
 *
 *    - El PUT /{id} y el POST eran la misma operacion sin saberlo: ahora es un POST que
 *      hace upsert por la clave.
 *    - El GET /{id} no tiene con que: no hay un id de fila que pedir. Las filas de una
 *      solicitud se leen por GET /v2/solicitudesImplVerificacion/{id}.
 *    - El DELETE se fue con el resto de los DELETE del proyecto. No reponerlo.
 */
@RequestScoped
@Path(SOLICITUDES_PRUEBAS)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ImplantacionPruebaController {
    @Inject
    private ImplantacionPruebaService implantacionPruebaService;

    /**
     * POST /v2/solicitudesNImplPruebas -- upsert por (idImplantacion, idTipoPrueba).
     *
     * Devuelve 200 y no 201 a proposito: el cliente no sabe (ni le importa) si la fila ya
     * estaba, y no hay un id nuevo que poner en Location.
     */
    @POST
    public Response guardar(@Valid ImplantacionPruebaRequestDto dto) {
        return Response.ok(implantacionPruebaService.guardar(dto)).build();
    }
}
