package org.example.dinamicas.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.ReferenciaInvalidaException;
import org.example.dinamicas.dto.ImplantacionPruebaDto;
import org.example.dinamicas.dto.ImplantacionPruebaRequestDto;
import org.example.dinamicas.mapper.ImplantacionPruebaMapper;
import org.example.dinamicas.model.ImplantacionPruebaEty;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.model.SolNImplantacionPruebasIdEty;
import org.example.dinamicas.repository.ImplantacionPruebaRepository;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.service.ImplantacionPruebaService;
import org.example.estaticos.model.MiniFormEstEty;
import org.example.estaticos.repository.CatTipoPruebaRepository;
import org.example.estaticos.repository.MiniFormEstRepository;

import java.util.List;
import java.util.Optional;

@Stateless
public class ImplantacionPruebaServiceImpl implements ImplantacionPruebaService {
    @Inject
    private ImplantacionPruebaRepository implantacionPruebaRepository;
    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;
    @Inject
    private ImplantacionPruebaMapper implantacionPruebaMapper;
    @Inject
    private CatTipoPruebaRepository catTipoPruebaRepository;
    @Inject
    private MiniFormEstRepository miniFormEstRepository;
    @Inject
    private ImplantacionVoBoRecalculador voBoRecalculador;

    /**
     * Upsert por (idImplantacion, idTipoPrueba).
     *
     * La clave es un @Embeddable, asi que la busqueda es un findById() normal con la clave
     * armada a mano desde el cuerpo del request -- que es justo lo que el cuerpo ya trae.
     */
    @Override
    public ImplantacionPruebaDto guardar(ImplantacionPruebaRequestDto dto) {
        Long solicitudId = dto.idImplantacion();
        Long tipoPruebaId = dto.idTipoPrueba();
        SolNImplantacionPruebasIdEty clave =
                new SolNImplantacionPruebasIdEty(solicitudId, tipoPruebaId);

        Optional<ImplantacionPruebaEty> existente = implantacionPruebaRepository.findById(clave);

        if (existente.isPresent()) {
            ImplantacionPruebaEty fila = existente.get();
            // actualizarDesde() NO toca id, solicitud ni tipoPrueba: son la clave primaria.
            implantacionPruebaMapper.actualizarDesde(fila, dto);
            fila.setEstado(estadoDe(dto));
            ImplantacionPruebaEty actualizado = implantacionPruebaRepository.update(fila);
            voBoRecalculador.recalcular(solicitudId);
            return implantacionPruebaMapper.toDto(actualizado);
        }

        SolNImplantacionEty solicitud = solNImplantacionRepository.findById(solicitudId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe la solicitud " + solicitudId));
        ImplantacionPruebaEty nuevo = implantacionPruebaMapper.toEntity(dto);
        nuevo.setId(clave);
        nuevo.setSolicitud(solicitud);
        nuevo.setTipoPrueba(catTipoPruebaRepository.findById(tipoPruebaId)
                .orElseThrow(() -> new ReferenciaInvalidaException(
                        "No existe el tipo de prueba " + tipoPruebaId)));
        nuevo.setEstado(estadoDe(dto));
        ImplantacionPruebaEty creado = implantacionPruebaRepository.insert(nuevo);
        voBoRecalculador.recalcular(solicitudId);
        return implantacionPruebaMapper.toDto(creado);
    }

    private MiniFormEstEty estadoDe(ImplantacionPruebaRequestDto dto) {
        Long estadoId = dto.idEstado();
        return miniFormEstRepository.findById(estadoId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe el estado " + estadoId));
    }

    @Override
    public List<ImplantacionPruebaDto> listarPorSolicitud(Long solicitudId) {
        return implantacionPruebaMapper.toDtoList(
                implantacionPruebaRepository.findBySolicitudId(solicitudId));
    }
}
