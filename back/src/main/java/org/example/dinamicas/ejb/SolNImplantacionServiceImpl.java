package org.example.dinamicas.ejb;

import jakarta.data.repository.CrudRepository;
import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.*;
import org.example.dinamicas.dto.*;
import org.example.dinamicas.service.*;
import org.example.dinamicas.mapper.ComponenteMapper;
import org.example.dinamicas.mapper.SolNImplantacionMapper;
import org.example.dinamicas.model.ImplComponenteEty;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.repository.ComponenteRepository;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.estaticos.service.ReadOnlyCatalogService;

import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Stateless
public class SolNImplantacionServiceImpl extends CrudServiceBase<SolNImplantacionEty, Long, SolNImplantacionRequestDto, SolNImplantacionDto> implements SolNImplantacionService {
    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;
    @Inject
    private ComponenteRepository componenteRepository;

    @Inject
    private SolNImplantacionMapper solNImplantacionMapper;
    @Inject
    private ComponenteMapper componenteMapper;

    @Inject
    private ReadOnlyCatalogService readOnlyCatalogService;

    @Inject
    private NotificacionImplantacionService notificaciones;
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
    private SolRImplantacionDocumentoService solRImplantacionDocumentoService;

    @Override
    protected CrudRepository<SolNImplantacionEty, Long> repository() {
        return solNImplantacionRepository;
    }

    @Override
    protected RequestResponseMapper<SolNImplantacionEty, SolNImplantacionRequestDto, SolNImplantacionDto> mapper() {
        return solNImplantacionMapper;
    }

    @Override
    protected String mensajeNoEncontrado(Long id) {
        return "No existe la solicitud " + id;
    }

    @Override
    public List<SolNImplantacionDto> listar() {
        return solNImplantacionMapper.toDtoList(solNImplantacionRepository.listarConCatalogos());
    }

    @Override
    public ImplantacionConComponentesDto buscarConComponentes(Long id) {
        SolNImplantacionEty solicitud = obtener(id);
        return new ImplantacionConComponentesDto(
                solNImplantacionMapper.toDto(solicitud),
                componenteMapper.toDtoList(solicitud.getComponentes()));
    }

    private static boolean componenteUtil(ComponenteRequestDto c) {
        return noVacio(c.componente()) && noVacio(c.version()) && noVacio(c.ubicacion());
    }

    private static boolean noVacio(String valor) {
        return valor != null && !valor.isBlank();
    }

    private List<ComponenteRequestDto> exigirAlMenosUnComponente(
            List<ComponenteRequestDto> entrantes) {
        List<ComponenteRequestDto> utiles = Objects.requireNonNullElse(entrantes, List.<ComponenteRequestDto>of())
                .stream()
                .filter(SolNImplantacionServiceImpl::componenteUtil)
                .toList();
        if (utiles.isEmpty()) {
            throw new ReglaDeNegocioException("La solicitud necesita al menos un componente");
        }
        return utiles;
    }

    @Override
    public ImplantacionConComponentesDto crear(ImplantacionConComponentesRequestDto dto) {
        SolNImplantacionRequestDto datos = dto.implantacion();

        List<ComponenteRequestDto> componentes = exigirAlMenosUnComponente(dto.componentes());

        SolNImplantacionEty nueva = solNImplantacionMapper.toEntity(datos);
        asignarCatalogos(nueva, datos);
        SolNImplantacionEty creada = solNImplantacionRepository.insert(nueva);

        List<ImplComponenteEty> hijos = componenteMapper.toEntityList(componentes);
        hijos.forEach(hijo -> hijo.setSolicitud(creada));
        List<ImplComponenteEty> componentesCreados = componenteRepository.insertAll(hijos);

        notificaciones.avisarAlta(creada);

        return new ImplantacionConComponentesDto(
                solNImplantacionMapper.toDto(creada),
                componenteMapper.toDtoList(componentesCreados));
    }

    @Override
    public ImplantacionConComponentesDto actualizar(Long id, ImplantacionConComponentesRequestDto dto) {
        SolNImplantacionEty existente = obtener(id);

        solNImplantacionMapper.actualizarDesde(existente, dto.implantacion());
        asignarCatalogos(existente, dto.implantacion());
        SolNImplantacionEty actualizada = solNImplantacionRepository.update(existente);

        if (dto.componentes() != null) {
            exigirAlMenosUnComponente(dto.componentes());
            sincronizarComponentes(actualizada, dto.componentes());
        }

        return new ImplantacionConComponentesDto(
                solNImplantacionMapper.toDto(actualizada),
                componenteMapper.toDtoList(actualizada.getComponentes()));
    }

    private void sincronizarComponentes(
            SolNImplantacionEty solicitud,
            List<ComponenteRequestDto> entrantes
    ) {
        List<ImplComponenteEty> existentes = solicitud.getComponentes();

        Set<Long> idsEntrantes = entrantes.stream()
                .map(ComponenteRequestDto::id)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        List<ImplComponenteEty> aEliminar = existentes.stream()
                .filter(existente -> !idsEntrantes.contains(existente.getId()))
                .toList();
        if (!aEliminar.isEmpty()) {
            componenteRepository.deleteAll(aEliminar);
            existentes.removeAll(aEliminar);
        }

        for (ComponenteRequestDto entrante : entrantes) {
            if (entrante.id() == null) {
                continue;
            }
            ImplComponenteEty existente = existentes.stream()
                    .filter(hijo -> hijo.getId().equals(entrante.id()))
                    .findFirst()
                    .orElseThrow(() -> new ReferenciaInvalidaException(
                            "No existe el componente " + entrante.id()));
            existente.setNombre(entrante.componente());
            existente.setVersion(entrante.version());
            existente.setDescripcion(entrante.ubicacion());
        }
        if (!existentes.isEmpty()) {
            componenteRepository.updateAll(existentes);
        }

        List<ComponenteRequestDto> nuevosDtos = entrantes.stream()
                .filter(entrante -> entrante.id() == null)
                .toList();
        if (!nuevosDtos.isEmpty()) {
            List<ImplComponenteEty> nuevos = componenteMapper.toEntityList(nuevosDtos);
            nuevos.forEach(hijo -> hijo.setSolicitud(solicitud));
            List<ImplComponenteEty> creadas = componenteRepository.insertAll(nuevos);
            existentes.addAll(creadas);
        }
    }

    private void asignarCatalogos(SolNImplantacionEty entidad, SolNImplantacionRequestDto dto) {
        entidad.setEstado(readOnlyCatalogService.getEstadoEty(dto.idEstado()));
        entidad.setSistema(readOnlyCatalogService.getSistemaEty(dto.idSistema()));
        entidad.setResponsableProyecto(readOnlyCatalogService.getResponsableEty(dto.idResponsableProyecto()));
        entidad.setResponsableDesarrollo(readOnlyCatalogService.getResponsableEty(dto.idResponsableDesarrollo()));
        entidad.setResponsableImplantacion(readOnlyCatalogService.getResponsableEty(dto.idResponsableImplantacion()));
        entidad.setAmbiente(readOnlyCatalogService.getAmbienteEty(dto.idAmbiente()));
    }

    @Override
    public ImplantacionVerificacionDto consultar(Long solicitudId) {
        if (solNImplantacionRepository.findById(solicitudId).isEmpty()) {
            throw new RecursoNoEncontradoException("No existe la solicitud " + solicitudId);
        }
        return ImplantacionVerificacionDto.builder()
                .idImplantacion(solicitudId)
                .checklist(checklistService.listarPorSolicitud(solicitudId))
                .pruebas(pruebaService.listarPorSolicitud(solicitudId))
                .documento(documentoService.buscarPorSolicitud(solicitudId))
                .avisoVersiones(avisoVersionService.buscarPorSolicitud(solicitudId))
                .voBo(voBoService.buscarPorSolicitudONulo(solicitudId))
                .documentosImportados(solRImplantacionDocumentoService.listarPorSolicitud(solicitudId))
                .build();
    }
}