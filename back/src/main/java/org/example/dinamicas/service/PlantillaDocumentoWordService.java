package org.example.dinamicas.service;

import org.example.dinamicas.dto.PlantillaDocumentoWordDto;
import org.example.dinamicas.dto.PlantillaDocumentoWordRequestDto;

import java.util.List;

public interface PlantillaDocumentoWordService {
    /** La plantilla vigente, o null si todavia no se subio ninguna. */
    PlantillaDocumentoWordDto vigenteONulo();

    List<PlantillaDocumentoWordDto> listar();

    /** Los bytes de una plantilla, para servirla como descarga. */
    byte[] archivoDe(Long id);

    /** Sube una plantilla nueva y la deja como vigente; la anterior queda inactiva. */
    PlantillaDocumentoWordDto guardar(PlantillaDocumentoWordRequestDto dto);
}
