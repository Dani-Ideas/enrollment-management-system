package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.RecursoNoEncontradoException;
import org.example.comun.correo.ServicioCorreo;
import org.example.dinamicas.correo.PlantillasCorreoImplantacion;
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

// Bean compartido, NO expuesto por REST -- recalcula los 3 booleanos de IMPL_VOBO cada
// vez que cambia una fila de checklist/prueba/documento (llamado desde los 4 service impl de
// esas entidades). Reemplaza al viejo "recomputarEmitido" que vivia duplicado en cada
// Diploma*ServiceImpl.
//
// Regla de completitud (ASUNCION, no documentada en otro lado): "completo" = existe al menos
// una fila Y todas sus filas tienen un MiniFormEstEty cuyo nombre es exactamente
// ESTADO_TERMINAL (case-insensitive). El catalogo real de estados (ver seed de
// CAT_ESTADO/MINIFORMEST) es Pendiente/En progreso/Completada/Cancelada -- "Completada" es
// el unico que tiene sentido como terminal. Si el catalogo cambia, este es el unico ajuste
// necesario.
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

    // 📧 CORREOS: el aviso de "Vo.Bo. completo" sale de aca porque este es el unico punto
    // que sabe cuando los tres booleanos pasan a true.
    @Inject
    private PlantillasCorreoImplantacion plantillasCorreo;
    @Inject
    private ServicioCorreo servicioCorreo;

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

        // Como estaba ANTES de este recalculo. Hace falta para avisar solo en la
        // TRANSICION a completo: este metodo corre despues de cada fila de
        // checklist/prueba/documento que se toca, asi que sin esta comparacion el correo
        // de "Vo.Bo. completo" saldria de nuevo en cada guardado posterior.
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
            // El envio es asincrono y se traga sus propios errores (ver ServicioCorreoImpl):
            // que el SMTP falle no puede deshacer el recalculo del Vo.Bo.
            servicioCorreo.enviar(plantillasCorreo.delVoBoCompleto(voBo.getSolicitud()));
        }
    }

    private boolean esTerminal(MiniFormEstEty estado) {
        return estado != null && ESTADO_TERMINAL.equalsIgnoreCase(estado.getEstado());
    }
}
