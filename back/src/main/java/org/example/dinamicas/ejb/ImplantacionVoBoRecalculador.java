package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.RecursoNoEncontradoException;
import org.example.dinamicas.service.NotificacionImplantacionService;
import org.example.dinamicas.model.ImplantacionChecklistEty;
import org.example.dinamicas.model.ImplantacionDocumentoEty;
import org.example.dinamicas.model.ImplantacionPruebaEty;
import org.example.dinamicas.model.ImplantacionVoBoEty;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.repository.ImplantacionChecklistRepository;
import org.example.dinamicas.repository.ImplantacionDocumentoRepository;
import org.example.dinamicas.repository.ImplantacionPruebaRepository;
import org.example.dinamicas.repository.ImplantacionVoBoRepository;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.estaticos.model.MiniFormEstEty;

import java.util.List;

@Stateless
public class ImplantacionVoBoRecalculador {
    private static final String ESTADO_TERMINAL = "Completada";

    @Inject
    private ImplantacionChecklistRepository checklistRepository;
    @Inject
    private ImplantacionPruebaRepository pruebaRepository;
    @Inject
    private ImplantacionDocumentoRepository documentoRepository;
    @Inject
    private ImplantacionVoBoRepository voBoRepository;
    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;

    // 📧 CORREOS: el aviso de "Vo.Bo. completo" sale de aca porque este es el unico punto que sabe
    // cuando los tres booleanos pasan a true.
    @Inject
    private NotificacionImplantacionService notificaciones;

    public void recalcular(Long solicitudId) {
        List<ImplantacionChecklistEty> checklist = checklistRepository.findBySolicitudId(solicitudId);
        List<ImplantacionPruebaEty> pruebas = pruebaRepository.findBySolicitudId(solicitudId);
        ImplantacionDocumentoEty documento = documentoRepository.findBySolicitudId(solicitudId).orElse(null);

        boolean checklistCompleto = !checklist.isEmpty()
                && checklist.stream().allMatch(c -> esTerminal(c.getEstado()));
        boolean pruebasCompletas = !pruebas.isEmpty()
                && pruebas.stream().allMatch(p -> esTerminal(p.getEstado()));
        boolean documentacionCompleta = documento != null && documento.isCompleto();

        ImplantacionVoBoEty voBo = voBoRepository.findBySolicitudId(solicitudId).orElse(null);
        boolean esNuevo = voBo == null;
        if (esNuevo) {
            voBo = new ImplantacionVoBoEty();
            SolNImplantacionEty solicitud = solNImplantacionRepository.findById(solicitudId)
                    .orElseThrow(() -> new RecursoNoEncontradoException("No existe la solicitud " + solicitudId));
            voBo.setSolicitud(solicitud);
        }

        boolean estabaCompleto = !esNuevo
                && voBo.isChecklist() && voBo.isPruebas() && voBo.isDocumentacion();

        voBo.setChecklist(checklistCompleto);
        voBo.setPruebas(pruebasCompletas);
        voBo.setDocumentacion(documentacionCompleta);

        if (esNuevo) {
            voBoRepository.insert(voBo);
        } else {
            voBoRepository.update(voBo);
        }

        boolean quedaCompleto = checklistCompleto && pruebasCompletas && documentacionCompleta;
        if (quedaCompleto && !estabaCompleto) {
            notificaciones.avisarVoBoCompleto(voBo.getSolicitud());
        }
    }

    private boolean esTerminal(MiniFormEstEty estado) {
        return estado != null && ESTADO_TERMINAL.equalsIgnoreCase(estado.getEstado());
    }
}
