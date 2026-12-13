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
        List<CatComponenteDto> lstCatComponente,
        List<CatTipoSistemaUsoDto> lstCatTipoSistemaUso
) implements Serializable {
}
