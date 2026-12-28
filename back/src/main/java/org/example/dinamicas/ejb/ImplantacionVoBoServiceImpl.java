package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.RecursoNoEncontradoException;
import org.example.comun.ReferenciaInvalidaException;
import org.example.comun.ReglaDeNegocioException;
import org.example.dinamicas.dto.ImplantacionVoBoDto;
import org.example.dinamicas.dto.ImplantacionVoBoRequestDto;
import org.example.dinamicas.mapper.ImplantacionVoBoMapper;
import org.example.dinamicas.model.ImplantacionVoBoEty;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.repository.ImplantacionVoBoRepository;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.service.ImplantacionVoBoService;
import org.example.dinamicas.service.NotificacionImplantacionService;

@Stateless
public class ImplantacionVoBoServiceImpl implements ImplantacionVoBoService {
    @Inject
    private ImplantacionVoBoRepository implantacionVoBoRepository;
    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;
    @Inject
    private ImplantacionVoBoMapper implantacionVoBoMapper;

    // 📧 El aviso de "Vo.Bo. completo" salia de ImplantacionVoBoRecalculador, que ya no
    // existe: ahora el unico punto que sabe cuando las tres banderas quedan en true es este.
    @Inject
    private NotificacionImplantacionService notificaciones;

    @Override
    public ImplantacionVoBoDto buscarPorSolicitud(Long solicitudId) {
        return implantacionVoBoRepository.findBySolicitudId(solicitudId)
                .map(implantacionVoBoMapper::toDto)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "La solicitud " + solicitudId + " todavía no tiene Vo.Bo."));
    }

    @Override
    public ImplantacionVoBoDto buscarPorSolicitudONulo(Long solicitudId) {
        return implantacionVoBoRepository.findBySolicitudId(solicitudId)
                .map(implantacionVoBoMapper::toDto)
                .orElse(null);
    }

    /**
     * 🚦 LAS TRES FIRMAS. Desde que el Vo.Bo. dejo de calcularse solo, este es el unico
     * camino por el que las banderas cambian: el PUT que manda el boton de "Dar visto bueno"
     * o el de "Negar visto bueno".
     */
    @Override
    public ImplantacionVoBoDto guardar(Long solicitudId, ImplantacionVoBoRequestDto dto) {
        exigirCascada(dto);

        ImplantacionVoBoEty existente =
                implantacionVoBoRepository.findBySolicitudId(solicitudId).orElse(null);
        boolean estabaCompleto = existente != null
                && existente.isChecklist() && existente.isPruebas() && existente.isDocumentacion();

        ImplantacionVoBoDto guardado = existente == null
                ? insertar(solicitudId, dto)
                : actualizar(existente, dto);

        // Solo en el salto a completo, y una sola vez: sin el `!estabaCompleto` cada PUT
        // repetido sobre un Vo.Bo. ya completo volveria a avisar.
        if (dto.checklist() && dto.pruebas() && dto.documentacion() && !estabaCompleto) {
            implantacionVoBoRepository.findBySolicitudId(solicitudId)
                    .map(ImplantacionVoBoEty::getSolicitud)
                    .ifPresent(notificaciones::avisarVoBoCompleto);
        }
        return guardado;
    }

    /**
     * 🚦 LA CASCADA. Los tres vistos buenos se firman EN ORDEN, porque cada uno se apoya en
     * el anterior: el checklist sale de los requerimientos, pruebas es el reporte de esas
     * pruebas y documentacion son los reportes formales. Los unicos estados validos son los
     * prefijos de esa cadena:
     *
     *     (f,f,f) nada firmado     (t,f,f) checklist
     *     (t,t,f) + pruebas        (t,t,t) + documentacion = Vo.Bo. completo
     *
     * Cualquier otra combinacion es un salto de la cascada -- firmar pruebas sin el checklist
     * -- y se rechaza con 409.
     *
     * La misma regla cubre la NEGACION sin una ruta aparte: negar es mandar las tres en
     * false, y bajar una bandera del medio obliga a bajar tambien las que venian despues.
     * Por eso negar en documentacion o en pruebas "anula los otros vistos buenos": no es un
     * efecto especial, es el unico estado valido que queda.
     */
    private void exigirCascada(ImplantacionVoBoRequestDto dto) {
        if ((dto.pruebas() && !dto.checklist()) || (dto.documentacion() && !dto.pruebas())) {
            throw new ReglaDeNegocioException(
                    "Los vistos buenos se dan en orden: checklist, despues pruebas y despues "
                            + "documentacion. No se puede firmar uno sin el anterior.");
        }
    }

    private ImplantacionVoBoDto actualizar(ImplantacionVoBoEty existente, ImplantacionVoBoRequestDto dto) {
        implantacionVoBoMapper.actualizarDesde(existente, dto);
        return implantacionVoBoMapper.toDto(implantacionVoBoRepository.update(existente));
    }

    private ImplantacionVoBoDto insertar(Long solicitudId, ImplantacionVoBoRequestDto dto) {
        SolNImplantacionEty solicitud = solNImplantacionRepository.findById(solicitudId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe la solicitud " + solicitudId));
        ImplantacionVoBoEty nuevo = new ImplantacionVoBoEty();
        nuevo.setSolicitud(solicitud);
        implantacionVoBoMapper.actualizarDesde(nuevo, dto);
        return implantacionVoBoMapper.toDto(implantacionVoBoRepository.insert(nuevo));
    }
}
