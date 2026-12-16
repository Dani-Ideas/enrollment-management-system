package org.example.estaticos.ejb;

import jakarta.annotation.PostConstruct;
import jakarta.ejb.Lock;
import jakarta.ejb.LockType;
import jakarta.ejb.Singleton;
import jakarta.ejb.Startup;
import jakarta.inject.Inject;
import org.example.estaticos.dto.CatComponenteDto;
import org.example.estaticos.dto.CatEtapaImplantacionDto;
import org.example.estaticos.dto.CatTipoArquitecturaDto;
import org.example.estaticos.dto.CatTipoSistemaUsoDto;
import org.example.estaticos.dto.CatTipoPruebaDto;
import org.example.estaticos.dto.MiniFormAmbDto;
import org.example.estaticos.dto.MiniFormEstDto;
import org.example.estaticos.dto.MiniFormRespDto;
import org.example.estaticos.dto.MiniFormSisDto;
import org.example.estaticos.dto.CatDocumentoDto;
import org.example.estaticos.dto.TablasImplantacionDto;
import org.example.estaticos.repository.CatDocumentoRepository;
import org.example.estaticos.repository.CatEtapaImplantacionRepository;
import org.example.estaticos.repository.CatTipoArquitecturaRepository;
import org.example.estaticos.repository.CatTipoPruebaRepository;
import org.example.estaticos.repository.MiniFormAmbRepository;
import org.example.estaticos.repository.MiniFormEstRepository;
import org.example.estaticos.repository.MiniFormRespRepository;
import org.example.estaticos.repository.MiniFormSisRepository;
import org.example.estaticos.service.CatalogoImplantacionCache;
import org.example.estaticos.mapper.CatDocumentoMapper;
import org.example.estaticos.mapper.CatEtapaImplantacionMapper;
import org.example.estaticos.mapper.CatTipoArquitecturaMapper;
import org.example.estaticos.mapper.CatTipoPruebaMapper;
import org.example.estaticos.mapper.MiniFormAmbMapper;
import org.example.estaticos.mapper.MiniFormEstMapper;
import org.example.estaticos.mapper.MiniFormRespMapper;
import org.example.estaticos.mapper.MiniFormSisMapper;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Singleton
@Startup
public class CatalogoImplantacionCacheImpl implements CatalogoImplantacionCache {
    private static final System.Logger LOG = System.getLogger(CatalogoImplantacionCacheImpl.class.getName());

    @Inject
    private MiniFormEstRepository miniFormEstRepository;
    @Inject
    private MiniFormSisRepository miniFormSisRepository;
    @Inject
    private MiniFormRespRepository miniFormRespRepository;
    @Inject
    private MiniFormAmbRepository miniFormAmbRepository;
    @Inject
    private CatTipoPruebaRepository catTipoPruebaRepository;
    @Inject
    private CatTipoArquitecturaRepository catTipoArquitecturaRepository;
    @Inject
    private CatEtapaImplantacionRepository catEtapaImplantacionRepository;
    @Inject
    private CatDocumentoRepository catDocumentoRepository;

    @Inject
    private MiniFormEstMapper miniFormEstMapper;
    @Inject
    private MiniFormSisMapper miniFormSisMapper;
    @Inject
    private MiniFormRespMapper miniFormRespMapper;
    @Inject
    private MiniFormAmbMapper miniFormAmbMapper;
    @Inject
    private CatTipoPruebaMapper catTipoPruebaMapper;
    @Inject
    private CatTipoArquitecturaMapper catTipoArquitecturaMapper;
    @Inject
    private CatEtapaImplantacionMapper catEtapaImplantacionMapper;
    @Inject
    private CatDocumentoMapper catDocumentoMapper;

    private final Map<Long, MiniFormEstDto> estados = new ConcurrentHashMap<>();
    private final Map<Long, MiniFormSisDto> sistemas = new ConcurrentHashMap<>();
    private final Map<Long, MiniFormRespDto> responsables = new ConcurrentHashMap<>();
    private final Map<Long, MiniFormAmbDto> ambientes = new ConcurrentHashMap<>();
    private final Map<Long, CatTipoPruebaDto> tiposPrueba = new ConcurrentHashMap<>();
    private final Map<Long, CatTipoArquitecturaDto> tiposArquitectura = new ConcurrentHashMap<>();
    private final Map<Long, CatEtapaImplantacionDto> etapas = new ConcurrentHashMap<>();
    private final Map<Long, CatDocumentoDto> documentos = new ConcurrentHashMap<>();

    @PostConstruct
    private void precargar() {
        miniFormEstRepository.findAll().forEach(e -> estados.put(e.getId(), miniFormEstMapper.toDto(e)));
        miniFormSisRepository.findAll().forEach(s -> sistemas.put(s.getId(), miniFormSisMapper.toDto(s)));
        miniFormRespRepository.findAll().forEach(r -> responsables.put(r.getId(), miniFormRespMapper.toDto(r)));
        miniFormAmbRepository.findAll().forEach(a -> ambientes.put(a.getId(), miniFormAmbMapper.toDto(a)));
        catTipoPruebaRepository.findAll().forEach(t -> tiposPrueba.put(t.getId(), catTipoPruebaMapper.toDto(t)));
        catTipoArquitecturaRepository.findAll()
                .forEach(t -> tiposArquitectura.put(t.getId(), catTipoArquitecturaMapper.toDto(t)));
        catEtapaImplantacionRepository.findAll()
                .forEach(e -> etapas.put(e.getId(), catEtapaImplantacionMapper.toDto(e)));
        catDocumentoRepository.findAll()
                .forEach(d -> documentos.put(d.getId(), catDocumentoMapper.toDto(d)));

        boolean algunoVacio = estados.isEmpty() || sistemas.isEmpty() || responsables.isEmpty()
                || ambientes.isEmpty() || etapas.isEmpty();
        LOG.log(algunoVacio ? System.Logger.Level.WARNING : System.Logger.Level.INFO,
                "Catalogos de implantacion en cache: {0} estados, {1} sistemas, {2} responsables, {3} ambientes, {4} tipos de prueba, {5} etapas, {6} documentos",
                estados.size(), sistemas.size(), responsables.size(), ambientes.size(), tiposPrueba.size(), etapas.size(), documentos.size());
    }

    @Override
    @Lock(LockType.READ)
    public List<MiniFormEstDto> listarEstados() {
        return List.copyOf(estados.values());
    }

    @Override
    @Lock(LockType.READ)
    public List<MiniFormSisDto> listarSistemas() {
        return List.copyOf(sistemas.values());
    }

    @Override
    @Lock(LockType.READ)
    public List<MiniFormRespDto> listarResponsables() {
        return List.copyOf(responsables.values());
    }

    @Override
    @Lock(LockType.READ)
    public List<MiniFormAmbDto> listarAmbientes() {
        return List.copyOf(ambientes.values());
    }

    @Override
    @Lock(LockType.READ)
    public List<CatTipoPruebaDto> listarTiposPrueba() {
        return List.copyOf(tiposPrueba.values());
    }

    @Override
    @Lock(LockType.READ)
    public List<CatTipoArquitecturaDto> listarTiposArquitectura() {
        return List.copyOf(tiposArquitectura.values());
    }

    @Override
    @Lock(LockType.READ)
    public List<CatDocumentoDto> listarDocumentos() {
        return List.copyOf(documentos.values());
    }

    @Override
    @Lock(LockType.READ)
    public TablasImplantacionDto tablasImplantacion() {
        return new TablasImplantacionDto(
                List.copyOf(estados.values()),
                List.copyOf(sistemas.values()),
                List.copyOf(responsables.values()),
                List.copyOf(ambientes.values()),
                List.copyOf(tiposPrueba.values()),
                List.copyOf(tiposArquitectura.values()),
                List.copyOf(etapas.values()),
                List.copyOf(documentos.values()),
                List.<CatComponenteDto>of(),
                List.<CatTipoSistemaUsoDto>of()
        );
    }
}
