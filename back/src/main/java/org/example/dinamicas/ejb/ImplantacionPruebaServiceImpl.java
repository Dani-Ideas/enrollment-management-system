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
import org.example.estaticos.mapper.CatTipoPruebaMapper;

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
    private CatTipoPruebaMapper catTipoPruebaMapper;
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
            ImplantacionPruebaEty actualizado = implantacionPruebaRepository.update(fila);
            voBoRecalculador.recalcular(solicitudId);
            return implantacionPruebaMapper.toDto(actualizado);
        }

        SolNImplantacionEty solicitud = solNImplantacionRepository.findById(solicitudId)
                .orElseThrow(() -> new ReferenciaInvalidaException("No existe la solicitud " + solicitudId));
        ImplantacionPruebaEty nuevo = implantacionPruebaMapper.toEntity(dto);
        // El @EmbeddedId se setea explicito ademas de las relaciones. @MapsId lo completaria
        // solo al hacer flush, pero dejarlo en null hasta entonces es pedirle un NPE al
        // proveedor; con la clave puesta de entrada, insert() y el toDto() de la vuelta
        // trabajan sobre una entidad entera.
        nuevo.setId(clave);
        nuevo.setSolicitud(solicitud);
        // desdeId() tira 422 si el id de tipo no existe.
        nuevo.setTipoPrueba(catTipoPruebaMapper.desdeId(tipoPruebaId));
        ImplantacionPruebaEty creado = implantacionPruebaRepository.insert(nuevo);
        voBoRecalculador.recalcular(solicitudId);
        return implantacionPruebaMapper.toDto(creado);
    }

    @Override
    public List<ImplantacionPruebaDto> listarPorSolicitud(Long solicitudId) {
        return implantacionPruebaMapper.toDto(
                implantacionPruebaRepository.findBySolicitudId(solicitudId));
    }

    // ❗ ACA ESTABAN crearTodas(), reemplazarTodas() y las cuatro validaciones del UNIQUE
    //    (ID_IMPLANTACION, ID_TIPO_PRUEBA) sobre el lote entero. Se fueron con el envio
    //    agregado, y la regla que cuidaban dejo de existir: esa pareja es la PK, asi que
    //    "dos filas del mismo tipo" ya no es un error posible -- es una sola fila.
    //
    //    Tambien se fue obtener(Long): sin PK sustituta no hay id de fila con que pedirla.
}
