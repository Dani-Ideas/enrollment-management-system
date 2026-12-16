package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.ReferenciaInvalidaException;
import org.example.comun.RecursoNoEncontradoException;
import org.example.dinamicas.dto.ImplantacionChecklistDto;
import org.example.dinamicas.dto.ImplantacionChecklistRequestDto;
import org.example.dinamicas.mapper.ImplantacionChecklistMapper;
import org.example.dinamicas.model.ImplantacionChecklistEty;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.repository.ImplantacionChecklistRepository;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.service.ImplantacionChecklistService;

import java.util.List;

@Stateless
public class ImplantacionChecklistServiceImpl implements ImplantacionChecklistService {
    @Inject
    private ImplantacionChecklistRepository implantacionChecklistRepository;
    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;
    @Inject
    private ImplantacionChecklistMapper implantacionChecklistMapper;
    @Inject
    private ImplantacionVoBoRecalculador voBoRecalculador;

    @Override
    public ImplantacionChecklistDto buscarPorId(Long id) {
        return implantacionChecklistMapper.toDto(obtener(id));
    }

    @Override
    public ImplantacionChecklistDto crear(ImplantacionChecklistRequestDto dto) {
        Long solicitudId = dto.idImplantacion();
        SolNImplantacionEty solicitud = solNImplantacionRepository.findById(solicitudId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe la solicitud " + solicitudId));
        ImplantacionChecklistEty nuevo = implantacionChecklistMapper.toEntity(dto);
        nuevo.setSolicitud(solicitud);
        ImplantacionChecklistEty creado = implantacionChecklistRepository.insert(nuevo);
        voBoRecalculador.recalcular(solicitudId);
        return implantacionChecklistMapper.toDto(creado);
    }

    @Override
    public ImplantacionChecklistDto actualizar(Long id, ImplantacionChecklistRequestDto dto) {
        ImplantacionChecklistEty existente = obtener(id);
        implantacionChecklistMapper.actualizarDesde(existente, dto);
        ImplantacionChecklistEty actualizado = implantacionChecklistRepository.update(existente);
        voBoRecalculador.recalcular(existente.getSolicitud().getId());
        return implantacionChecklistMapper.toDto(actualizado);
    }

    // ❗ ACA ESTABA eliminar(Long). Se fue junto con el resto de los DELETE del proyecto:
    //    en el proyecto real casi no hay metodos de eliminacion y ninguno grande, asi que es
    //    codigo que no se va a agregar. La pantalla solo deja quitar filas que todavia NO se
    //    guardaron (las que tienen id null); una fila ya guardada se corrige, no se borra.

    @Override
    public List<ImplantacionChecklistDto> listarPorSolicitud(Long solicitudId) {
        return implantacionChecklistMapper.toDto(
                implantacionChecklistRepository.findBySolicitudId(solicitudId));
    }

    // ❗ ACA ESTABAN crearTodas() Y reemplazarTodas(), el alta y la sincronizacion en lote
    //    del envio agregado. Se fueron con el: la pantalla guarda fila por fila con
    //    crear/actualizar/eliminar, que son las rutas del contrato de produccion, y se queda
    //    con el id de cada fila creada para no duplicarla al reintentar.

    private ImplantacionChecklistEty obtener(Long id) {
        return implantacionChecklistRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe el checklist " + id));
    }
}
