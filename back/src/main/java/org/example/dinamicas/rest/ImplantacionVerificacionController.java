package org.example.dinamicas.rest;

import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.example.dinamicas.service.ImplantacionVerificacionService;

import static org.example.general.ApplicationConfig.Endpoints.SOLICITUDES_VERIFICACION;

// ⭐ /v2/solicitudesImplVerificacion -- SOLO LECTURA: la verificacion de una solicitud, entera.
//
//   GET /{id} -> el estado completo (checklist, pruebas, documento, aviso, Vo.Bo.).
//
// Por que existe: el GET de cada panel es por id de FILA, no por solicitud, asi que un
// cliente que abre una solicitud para editarla no tendria como enterarse de que filas ya
// estan guardadas. Los repositorios ya tenian el findBySolicitudId; esto nada mas lo expone.
//
// ❗ YA NO HAY POST NI PUT ACA. El envio agregado -- un solo cuerpo con los cuatro paneles --
//    se saco: cada paso del wizard se guarda SOLO, contra su propia ruta del contrato de
//    produccion (/solicitudesImplChecklist, /solicitudesNImplPruebas,
//    /solicitudesNImplDocumento, /solicitudesImplAvisoVersiones), con su propio boton de
//    guardar. No reintroducir el agregado: la pantalla ya no lo llama.
//
// ❗ Esta ruta NO es del contrato de produccion. Es la segunda excepcion del proyecto, junto
//    con /v2/correos/implantacion.
@RequestScoped
@Path(SOLICITUDES_VERIFICACION)
@Produces(MediaType.APPLICATION_JSON)
public class ImplantacionVerificacionController {
    @Inject
    private ImplantacionVerificacionService implantacionVerificacionService;

    // El {id} es el ID_IMPLANTACION, no la PK de ninguna fila de panel.
    @GET
    @Path("/{id}")
    public Response consultar(@PathParam("id") Long solicitudId) {
        return Response.ok(implantacionVerificacionService.consultar(solicitudId)).build();
    }
}
