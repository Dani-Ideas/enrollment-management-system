package org.example.dinamicas.ejb;

import jakarta.data.repository.CrudRepository;
import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.CrudServiceBase;
import org.example.comun.ReferenciaInvalidaException;
import org.example.comun.ReglaDeNegocioException;
import org.example.comun.RequestResponseMapper;
import org.example.comun.correo.ServicioCorreo;
import org.example.dinamicas.correo.PlantillasCorreoImplantacion;
import org.example.dinamicas.dto.ComponenteRequestDto;
import org.example.dinamicas.dto.ImplantacionConComponentesDto;
import org.example.dinamicas.dto.ImplantacionConComponentesRequestDto;
import org.example.dinamicas.dto.SolNImplantacionDto;
import org.example.dinamicas.dto.SolNImplantacionRequestDto;
import org.example.dinamicas.mapper.ComponenteMapper;
import org.example.dinamicas.mapper.SolNImplantacionMapper;
import org.example.dinamicas.model.ImplComponenteEty;
import org.example.dinamicas.model.SolNImplantacionEty;
import org.example.dinamicas.repository.ComponenteRepository;
import org.example.dinamicas.repository.SolNImplantacionRepository;
import org.example.dinamicas.service.SolNImplantacionService;

import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

// Reemplaza, para las altas nuevas, a ImplantacionServiceImpl (que sigue existiendo tal
// cual, solo para leer/editar lo ya creado antes de este cambio).
//
// Aca vivia la regla de cadena (resolverYValidarAnterior), equivalente de las viejas
// validarDiplomaXCompleto de CadenaDiplomasServiceImpl/ImplantacionSecundariaServiceImpl/
// ImplantacionUniversidadServiceImpl. Se elimino junto con CAT_ETAPA_IMPLANTACION: se apoyaba
// en el orden de la etapa y sin el no hay "etapa previa" que validar. La unica regla de
// negocio que queda es exigirAlMenosUnComponente().
@Stateless
public class SolNImplantacionServiceImpl extends CrudServiceBase<SolNImplantacionEty, Long, SolNImplantacionRequestDto, SolNImplantacionDto>
        implements SolNImplantacionService {

    @Inject
    private SolNImplantacionRepository solNImplantacionRepository;
    @Inject
    private ComponenteRepository componenteRepository;

    @Inject
    private SolNImplantacionMapper solNImplantacionMapper;
    @Inject
    private ComponenteMapper componenteMapper;

    // 📧 CORREOS: el aviso del alta. Se dispara en crear() y en ningun otro lado --
    // actualizar() no avisa, porque una correccion de datos no es un hecho que haya que
    // anunciarle a los tres responsables.
    @Inject
    private PlantillasCorreoImplantacion plantillasCorreo;
    @Inject
    private ServicioCorreo servicioCorreo;

    // Aca estaban inyectados ademas los 5 repositorios y los 5 mappers de los paneles
    // (checklist, pruebas, documento, aviso de versiones, VoBo). Los usaba un solo metodo,
    // buscarConPaneles(), que armaba la solicitud con TODOS sus paneles de una. Ese
    // endpoint no existe en el contrato de produccion -- el front arma esa vista del lado
    // del cliente -- asi que al irse el metodo los 10 campos quedaron sin un solo uso.
    // Cada panel tiene su propio service, que es quien los usa ahora.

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
        return solNImplantacionMapper.toDto(solNImplantacionRepository.listarConCatalogos());
    }

    @Override
    public ImplantacionConComponentesDto buscarConComponentes(Long id) {
        SolNImplantacionEty solicitud = obtener(id);
        return new ImplantacionConComponentesDto(
                solNImplantacionMapper.toDto(solicitud),
                componenteMapper.toDto(solicitud.getComponentes()));
    }

    // REGLA DE NEGOCIO: una solicitud necesita AL MENOS UN componente (lo que el DTO
    // todavia llama "componentes"). Una solicitud de implantacion sin
    // componentes no implanta nada, asi que no tiene sentido registrarla.
    //
    // Va en el service y no solo en el front: el front puede deshabilitar el boton, pero
    // la regla tiene que valer tambien para quien llame al endpoint directo. 409 y no 400
    // porque no es un problema de forma del request -- el request es valido, lo que no se
    // puede es dejar la solicitud sin componentes.
    // Las tres columnas de IMPL_COMPONENTE son NOT NULL, asi que una fila a medio llenar
    // no es un componente: se descarta igual que una vacia. Mismo criterio que
    // componenteValido() en el front, para que el boton y el endpoint no discrepen.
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

        // Ultima validacion antes de insertar: si no hay componentes, no se crea la
        // solicitud (si fuera al reves quedaria una solicitud huerfana).
        List<ComponenteRequestDto> componentes = exigirAlMenosUnComponente(dto.componentes());

        SolNImplantacionEty nueva = solNImplantacionMapper.toEntity(datos);
        SolNImplantacionEty creada = solNImplantacionRepository.insert(nueva);

        List<ImplComponenteEty> hijos = componenteMapper.toEntity(componentes);
        hijos.forEach(hijo -> hijo.setSolicitud(creada));
        List<ImplComponenteEty> componentesCreados = componenteRepository.insertAll(hijos);

        // El aviso sale DESPUES de que los dos inserts salieron bien: si el de componentes
        // falla, no se anuncio una solicitud que no quedo registrada. El envio es asincrono
        // y se traga sus propios errores (ver ServicioCorreoImpl), asi que no puede hacer
        // fallar el alta ni devolverle un 500 al usuario por un problema de SMTP.
        servicioCorreo.enviar(plantillasCorreo.delAlta(creada));

        return new ImplantacionConComponentesDto(
                solNImplantacionMapper.toDto(creada),
                componenteMapper.toDto(componentesCreados));
    }

    @Override
    public ImplantacionConComponentesDto actualizar(Long id, ImplantacionConComponentesRequestDto dto) {
        SolNImplantacionEty existente = obtener(id);

        solNImplantacionMapper.actualizarDesde(existente, dto.implantacion());
        SolNImplantacionEty actualizada = solNImplantacionRepository.update(existente);

        if (dto.componentes() != null) {
            // Misma regla que al crear: quitar el ultimo componente dejaria la solicitud
            // sin nada que implantar. Si el cliente no manda la lista (null) no se toca
            // nada, y los componentes que ya tenia siguen ahi.
            exigirAlMenosUnComponente(dto.componentes());
            sincronizarComponentes(actualizada, dto.componentes());
        }

        return new ImplantacionConComponentesDto(
                solNImplantacionMapper.toDto(actualizada),
                componenteMapper.toDto(actualizada.getComponentes()));
    }

    // Mismo mecanismo que ImplantacionServiceImpl.sincronizarComponentes (3
    // llamadas al Repository, no una por fila), con "solicitud" en vez de "implantacion".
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
            // Las tres columnas, no solo la descripcion: si no, editar el nombre o la
            // version de una fila existente se perdia en silencio.
            //
            // Los nombres del DTO no son los de las columnas (componente -> NOMBRE,
            // ubicacion -> DESCRIPCION, ver ComponenteDto): el contrato de produccion los
            // llama distinto.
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
            List<ImplComponenteEty> nuevos = componenteMapper.toEntity(nuevosDtos);
            nuevos.forEach(hijo -> hijo.setSolicitud(solicitud));
            List<ImplComponenteEty> creadas = componenteRepository.insertAll(nuevos);
            existentes.addAll(creadas);
        }
    }
}
