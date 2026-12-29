package org.example.estaticos.service;

import org.example.estaticos.model.CatDocumentoEty;
import org.example.estaticos.model.CatEtapaImplantacionEty;
import org.example.estaticos.model.CatTipoArquitecturaEty;
import org.example.estaticos.model.CatTipoPruebaEty;
import org.example.estaticos.model.MiniFormAmbEty;
import org.example.estaticos.model.MiniFormEstEty;
import org.example.estaticos.model.MiniFormRespEty;
import org.example.estaticos.model.MiniFormSisEty;

/**
 * Resuelve un id de catalogo a su ENTIDAD, para colgarla de una FK. Es el unico lugar donde
 * se busca una fila de catalogo para escribir: antes cada service de dinamicas inyectaba los
 * repositorios que necesitaba -- MiniFormEstRepository estaba en cinco a la vez -- y repetia
 * el mismo findById con su propio orElseThrow.
 *
 * Nombre y forma de los metodos tomados de proyectoDebut, donde esta clase ya existe y
 * CatalogosGeneralesServiceImpl la usa para todo menos el bundle.
 *
 * No se confunde con CatalogoImplantacionCache, que sirve los catalogos ya en DTO para las
 * pantallas: esto devuelve entidades administradas, que es lo que necesita un setter de FK.
 */
public interface ReadOnlyCatalogService {
    MiniFormEstEty getEstadoEty(Long idEstado);

    MiniFormSisEty getSistemaEty(Long idSistema);

    MiniFormRespEty getResponsableEty(Long idResponsable);

    MiniFormAmbEty getAmbienteEty(Long idAmbiente);

    CatTipoPruebaEty getTipoPruebaEty(Long idTipoPrueba);

    CatTipoArquitecturaEty getTipoArquitecturaEty(Long idTipoArquitectura);

    CatEtapaImplantacionEty getEtapaImplantacionEty(Long idEtapaImplantacion);

    CatDocumentoEty getDocumentoEty(Long idDocumento);
}
