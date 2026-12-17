package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.RecursoNoEncontradoException;
import org.example.dinamicas.dto.ImplantacionVerificacionDto;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.service.ImplantacionAvisoVersionService;
import org.example.dinamicas.service.ImplantacionChecklistService;
import org.example.dinamicas.service.ImplantacionDocumentoImportacionService;
import org.example.dinamicas.service.ImplantacionDocumentoService;
import org.example.dinamicas.service.ImplantacionPruebaService;
import org.example.dinamicas.service.ImplantacionVerificacionService;
import org.example.dinamicas.service.ImplantacionVoBoService;

// ⭐ LECTOR, NO PERSISTIDOR.
//
// No tiene ni un repositorio de panel inyectado -- salvo el de la solicitud, para verificar
// el padre una sola vez. Cada panel lo lee su propio servicio.
//
// ❗ ACA VIVIA EL ENVIO AGREGADO y ya no vive mas. Tenia un registrar()/reemplazar() que
//    orquestaba crearTodas()/reemplazarTodas() de los cuatro paneles dentro de UNA
//    transaccion @Stateless, de modo que si la fila 3 de 5 fallaba se iban las dos
//    primeras con ella. Eso se saco a pedido: el wizard guarda paso por paso, cada uno
//    contra la ruta de su panel.
//
//    Lo que se perdio con eso es justamente la transaccion: guardando por paso, un fallo a
//    mitad del lote de checklist o de pruebas deja las filas anteriores escritas. El front
//    lo compensa quedandose con el id de cada fila creada, asi que reintentar actualiza en
//    vez de duplicar. Si algun dia hay que volver a tener todo-o-nada, esta clase es el
//    lugar y el historial de git tiene la version que lo hacia.
@Stateless
public class ImplantacionVerificacionServiceImpl implements ImplantacionVerificacionService {

    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;
    @Inject
    private ImplantacionChecklistService checklistService;
    @Inject
    private ImplantacionPruebaService pruebaService;
    @Inject
    private ImplantacionDocumentoService documentoService;
    @Inject
    private ImplantacionAvisoVersionService avisoVersionService;
    @Inject
    private ImplantacionVoBoService voBoService;
    @Inject
    private ImplantacionDocumentoImportacionService documentoImportacionService;

    // ⭐ GET: el estado completo, sin escribir nada.
    //
    // buscarPorSolicitudONulo y no buscarPorSolicitud: una solicitud que todavia no tiene
    // fila en IMPL_VOBO no es un 404, es un Vo.Bo. en null. Y como
    // RecursoNoEncontradoException es una RuntimeException lanzada desde otro EJB, atraparla
    // aca no alcanzaria: ya habria marcado la transaccion para rollback.
    @Override
    public ImplantacionVerificacionDto consultar(Long solicitudId) {
        if (solNImplantacionRepository.findById(solicitudId).isEmpty()) {
            throw new RecursoNoEncontradoException("No existe la solicitud " + solicitudId);
        }
        return new ImplantacionVerificacionDto(
                solicitudId,
                checklistService.listarPorSolicitud(solicitudId),
                pruebaService.listarPorSolicitud(solicitudId),
                documentoService.buscarPorSolicitud(solicitudId),
                avisoVersionService.buscarPorSolicitud(solicitudId),
                voBoService.buscarPorSolicitudONulo(solicitudId),
                // Clave compuesta (ID_IMPLANTACION, ID_DOCUMENTO): por eso se busca por la
                // mitad de la clave y vuelve una lista, igual que pruebas. El @Query del
                // repositorio navega i.id.idImplantacion.
                documentoImportacionService.listarPorSolicitud(solicitudId));
    }
}
