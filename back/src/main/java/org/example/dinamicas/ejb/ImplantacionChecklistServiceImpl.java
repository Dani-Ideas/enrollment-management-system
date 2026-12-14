package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.ReferenciaInvalidaException;
import org.example.comun.RecursoNoEncontradoException;
import org.example.dinamicas.dto.ImplantacionChecklistDto;
import org.example.dinamicas.dto.ImplantacionChecklistFilaRequestDto;
import org.example.dinamicas.dto.ImplantacionChecklistRequestDto;
import org.example.dinamicas.mapper.ImplantacionChecklistMapper;
import org.example.dinamicas.model.ImplantacionChecklistEty;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.repository.ImplantacionChecklistRepository;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.service.ImplantacionChecklistService;

import java.util.ArrayList;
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

    @Override
    public void eliminar(Long id) {
        ImplantacionChecklistEty existente = obtener(id);
        Long solicitudId = existente.getSolicitud().getId();
        implantacionChecklistRepository.delete(existente);
        voBoRecalculador.recalcular(solicitudId);
    }

    // ⭐ ALTA EN LOTE, para el envio agregado de la verificacion.
    //
    // Una sola verificacion de que la solicitud existe (antes era una por fila), un
    // insertAll, y UN recalculo de Vo.Bo. al final en vez de uno por fila. El metodo es
    // seguro llamado solo: deja el Vo.Bo. consistente aunque nadie mas recalcule despues.
    //
    // Es alta, no sincronizacion: agrega las filas que vienen y no borra ni toca las que ya
    // estaban. Reenviar el mismo lote agrega las filas de nuevo -- IMPL_CHECKLIST no tiene
    // ningun UNIQUE que lo impida, asi que quien reenvie decide, no este metodo.
    @Override
    public List<ImplantacionChecklistDto> crearTodas(Long solicitudId, List<ImplantacionChecklistFilaRequestDto> filas) {
        if (filas == null || filas.isEmpty()) {
            return List.of();
        }
        SolNImplantacionEty solicitud = solNImplantacionRepository.findById(solicitudId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe la solicitud " + solicitudId));

        List<ImplantacionChecklistEty> nuevas = new ArrayList<>(filas.size());
        for (ImplantacionChecklistFilaRequestDto fila : filas) {
            ImplantacionChecklistEty entidad = implantacionChecklistMapper.desdeFila(fila);
            entidad.setSolicitud(solicitud);
            nuevas.add(entidad);
        }

        List<ImplantacionChecklistEty> creadas = implantacionChecklistRepository.insertAll(nuevas);
        voBoRecalculador.recalcular(solicitudId);
        return implantacionChecklistMapper.toDto(creadas);
    }

    @Override
    public List<ImplantacionChecklistDto> listarPorSolicitud(Long solicitudId) {
        return implantacionChecklistMapper.toDto(
                implantacionChecklistRepository.findBySolicitudId(solicitudId));
    }

    // ⭐ SINCRONIZAR, para "actualizar": la solicitud queda con exactamente las filas que
    // vienen. Borrar y volver a insertar, y no un merge fila por fila, porque las filas que
    // manda el cliente NO traen su id (ver ImplantacionChecklistFilaRequestDto): sin id no
    // hay forma de emparejar una fila nueva con una guardada, asi que cualquier "merge"
    // seria adivinar por contenido.
    //
    // ❗ Borra lo que no viene. Quien llame a esto tiene que mandar el lote COMPLETO: si
    //    manda una lista vacia, la solicitud se queda sin checklist, que es exactamente lo
    //    que pidio. Por eso el endpoint agregado separa POST (agregar) de PUT (reemplazar).
    @Override
    public List<ImplantacionChecklistDto> reemplazarTodas(Long solicitudId, List<ImplantacionChecklistFilaRequestDto> filas) {
        SolNImplantacionEty solicitud = solNImplantacionRepository.findById(solicitudId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe la solicitud " + solicitudId));

        List<ImplantacionChecklistEty> guardadas = implantacionChecklistRepository.findBySolicitudId(solicitudId);
        if (!guardadas.isEmpty()) {
            implantacionChecklistRepository.deleteAll(guardadas);
        }

        List<ImplantacionChecklistDto> creadas = List.of();
        if (filas != null && !filas.isEmpty()) {
            List<ImplantacionChecklistEty> nuevas = new ArrayList<>(filas.size());
            for (ImplantacionChecklistFilaRequestDto fila : filas) {
                ImplantacionChecklistEty entidad = implantacionChecklistMapper.desdeFila(fila);
                entidad.setSolicitud(solicitud);
                nuevas.add(entidad);
            }
            creadas = implantacionChecklistMapper.toDto(implantacionChecklistRepository.insertAll(nuevas));
        }

        voBoRecalculador.recalcular(solicitudId);
        return creadas;
    }

    private ImplantacionChecklistEty obtener(Long id) {
        return implantacionChecklistRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe el checklist " + id));
    }
}
