package org.example.estaticos.service;

import org.example.estaticos.dto.CatDocumentoDto;
import org.example.estaticos.dto.CatTipoArquitecturaDto;
import org.example.estaticos.dto.CatTipoPruebaDto;
import org.example.estaticos.dto.MiniFormAmbDto;
import org.example.estaticos.dto.MiniFormEstDto;
import org.example.estaticos.dto.MiniFormRespDto;
import org.example.estaticos.dto.MiniFormSisDto;
import org.example.estaticos.dto.TablasImplantacionDto;

import java.util.List;

public interface CatalogoImplantacionCache {
    List<MiniFormEstDto> listarEstados();

    List<MiniFormSisDto> listarSistemas();

    List<MiniFormRespDto> listarResponsables();

    List<MiniFormAmbDto> listarAmbientes();

    List<CatTipoPruebaDto> listarTiposPrueba();

    List<CatTipoArquitecturaDto> listarTiposArquitectura();

    List<CatDocumentoDto> listarDocumentos();

    TablasImplantacionDto tablasImplantacion();
}
