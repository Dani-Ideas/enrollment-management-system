package org.example.estaticos.ejb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import org.example.comun.ReferenciaInvalidaException;
import org.example.estaticos.model.CatDocumentoEty;
import org.example.estaticos.model.CatEtapaImplantacionEty;
import org.example.estaticos.model.CatTipoArquitecturaEty;
import org.example.estaticos.model.CatTipoPruebaEty;
import org.example.estaticos.model.MiniFormAmbEty;
import org.example.estaticos.model.MiniFormEstEty;
import org.example.estaticos.model.MiniFormRespEty;
import org.example.estaticos.model.MiniFormSisEty;
import org.example.estaticos.repository.CatDocumentoRepository;
import org.example.estaticos.repository.CatEtapaImplantacionRepository;
import org.example.estaticos.repository.CatTipoArquitecturaRepository;
import org.example.estaticos.repository.CatTipoPruebaRepository;
import org.example.estaticos.repository.MiniFormAmbRepository;
import org.example.estaticos.repository.MiniFormEstRepository;
import org.example.estaticos.repository.MiniFormRespRepository;
import org.example.estaticos.repository.MiniFormSisRepository;
import org.example.estaticos.service.ReadOnlyCatalogService;

import java.util.Optional;

@Stateless
public class ReadOnlyCatalogServiceImpl implements ReadOnlyCatalogService {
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

    @Override
    public MiniFormEstEty getEstadoEty(Long idEstado) {
        return exigir(miniFormEstRepository.findById(idEstado), "el estado", idEstado);
    }

    @Override
    public MiniFormSisEty getSistemaEty(Long idSistema) {
        return exigir(miniFormSisRepository.findById(idSistema), "el sistema", idSistema);
    }

    @Override
    public MiniFormRespEty getResponsableEty(Long idResponsable) {
        return exigir(miniFormRespRepository.findById(idResponsable), "el responsable", idResponsable);
    }

    @Override
    public MiniFormAmbEty getAmbienteEty(Long idAmbiente) {
        return exigir(miniFormAmbRepository.findById(idAmbiente), "el ambiente", idAmbiente);
    }

    @Override
    public CatTipoPruebaEty getTipoPruebaEty(Long idTipoPrueba) {
        return exigir(catTipoPruebaRepository.findById(idTipoPrueba), "el tipo de prueba", idTipoPrueba);
    }

    @Override
    public CatTipoArquitecturaEty getTipoArquitecturaEty(Long idTipoArquitectura) {
        return exigir(catTipoArquitecturaRepository.findById(idTipoArquitectura),
                "el tipo de arquitectura", idTipoArquitectura);
    }

    @Override
    public CatEtapaImplantacionEty getEtapaImplantacionEty(Long idEtapaImplantacion) {
        return exigir(catEtapaImplantacionRepository.findById(idEtapaImplantacion),
                "la etapa", idEtapaImplantacion);
    }

    @Override
    public CatDocumentoEty getDocumentoEty(Long idDocumento) {
        return exigir(catDocumentoRepository.findById(idDocumento),
                "el documento de catalogo", idDocumento);
    }

    /**
     * Los mensajes son los que ya devolvian los services, para no cambiar lo que ve el front.
     * Un id nulo entra por aca y sale como 422: los request que anidan el catalogo pueden
     * traer el objeto sin su PK adentro, y eso es una referencia invalida, no un NPE.
     */
    private <T> T exigir(Optional<T> encontrado, String queEs, Long id) {
        return encontrado.orElseThrow(
                () -> new ReferenciaInvalidaException("No existe " + queEs + " " + id));
    }
}
