package org.example.estaticos.dto;

import org.example.estaticos.dto.MiniFormAmbDto;
import org.example.estaticos.dto.MiniFormEstDto;
import org.example.estaticos.dto.MiniFormRespDto;
import org.example.estaticos.dto.MiniFormSisDto;

import java.io.Serializable;
import java.util.List;

public record TablasImplantacionDto(
        List<MiniFormEstDto> lstCatEstado,
        List<MiniFormSisDto> lstCatSistema,
        List<MiniFormRespDto> lstCatResponsable,
        List<MiniFormAmbDto> lstCatAmbiente,
        List<CatTipoPruebaDto> lstCatTipoPrueba,
        List<CatTipoArquitecturaDto> lstCatTipoArquitectura,
        List<CatEtapaImplantacionDto> lstCatEtapaImplantacion,
        // CAT_DOCUMENTO: el catalogo de documentos esperados en una importacion.
        // Entra al bundle por pedido explicito. Ojo con lo de siempre: esto sale de
        // CatalogoImplantacionCacheImpl, que carga UNA sola vez al arrancar, asi que un
        // documento agregado despues no aparece hasta el proximo redespliegue.
        List<CatDocumentoDto> lstCatDocumento,
        List<CatComponenteDto> lstCatComponente,
        List<CatTipoSistemaUsoDto> lstCatTipoSistemaUso
) implements Serializable {
}
