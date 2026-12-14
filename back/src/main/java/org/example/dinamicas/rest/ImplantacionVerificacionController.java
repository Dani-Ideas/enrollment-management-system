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
import org.example.dinamicas.dto.ImplantacionVerificacionRequestDto;
import org.example.dinamicas.service.ImplantacionVerificacionService;
import org.example.general.RespuestasRest;

import static org.example.general.ApplicationConfig.Endpoints.SOLICITUDES_VERIFICACION;

// ⭐ /v2/solicitudesImplVerificacion -- la verificacion de una solicitud, entera.
//
// Tres operaciones, y la diferencia entre las dos de escritura es TODO lo que separa a
// "crear" de "actualizar":
//
//   GET  /{id}  -> el estado completo (checklist, pruebas, documento, aviso, Vo.Bo.).
//   POST        -> AGREGA las filas que vienen. Para el alta.
//   PUT         -> SINCRONIZA: la solicitud queda con exactamente las filas que vienen.
//                  Para la actualizacion.
//
// Por que hacen falta las dos y no alcanza una:
//   - si "actualizar" usara POST, reenviar el checklist lo duplicaria (IMPL_CHECKLIST no
//     tiene UNIQUE) y reenviar las pruebas chocaria contra UNIQUE (ID_IMPLANTACION,
//     ID_TIPO_PRUEBA);
//   - si "crear" usara PUT daria igual (no hay nada que reemplazar), pero decir POST es
//     decir la verdad sobre lo que pasa.
//
// ❗ El PUT reemplaza con lo recibido, asi que hay que mandarle el lote COMPLETO. Para eso
//    esta el GET: se lee, se edita, se devuelve entero. Sin ese GET no habia forma de saber
//    que filas tenia la solicitud -- el GET de cada panel es por id de FILA, no por
//    solicitud.
//
// ❗ Esta ruta NO es del contrato de produccion. Es la segunda excepcion del proyecto, junto
//    con /v2/correos/implantacion. Las rutas por panel quedan en pie y sin tocar.
@RequestScoped
@Path(SOLICITUDES_VERIFICACION)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ImplantacionVerificacionController {
    @Inject
    private ImplantacionVerificacionService implantacionVerificacionService;

    // El {id} es el ID_IMPLANTACION, no la PK de ninguna fila de panel.
    @GET
    @Path("/{id}")
    public Response consultar(@PathParam("id") Long solicitudId) {
        return Response.ok(implantacionVerificacionService.consultar(solicitudId)).build();
    }

    // 201 sin Location: lo que se crea son N filas de varias tablas, no un recurso con URL
    // propia. El id de la solicitud ya viaja dentro de la respuesta, y con el se arma el GET.
    @POST
    public Response registrar(@Valid ImplantacionVerificacionRequestDto dto) {
        return RespuestasRest.creado(implantacionVerificacionService.registrar(dto));
    }

    // Sin {id} en la ruta: el id va en el cuerpo, como en el resto de los paneles de esta
    // API (es la convencion del contrato de produccion -- la solicitud viaja en el body).
    @PUT
    public Response reemplazar(@Valid ImplantacionVerificacionRequestDto dto) {
        return Response.ok(implantacionVerificacionService.reemplazar(dto)).build();
    }
}
