package org.example.dinamicas.service;

import org.example.dinamicas.dto.ConfirmarImportacionRequestDto;
import org.example.dinamicas.dto.ImplantacionDocumentoImportacionDto;
import org.example.dinamicas.dto.ImplantacionDocumentoImportacionRequestDto;
import org.example.dinamicas.dto.ImportarDocumentosWordRequestDto;
import org.example.dinamicas.dto.PrevisualizacionImportacionDto;

import java.util.List;

/**
 * 🐯 El CRU de las filas importadas: Crear/actualizar (son lo mismo, upsert por la clave),
 * Read, Update. Sin Delete, como el resto del proyecto.
 *
 * LA IMPORTACION SON DOS PASOS, y la separacion es el punto:
 *
 *   1. previsualizar(): lee el .docx y devuelve las filas que chupo. NO ESCRIBE NADA.
 *   2. confirmar():     recibe las filas que el usuario verifico y las guarda.
 *
 * Asi el usuario compara lo extraido contra su Word y corrige antes de que nada llegue a la
 * base. Si el paso 1 escribiera, una tabla mal leida ya habria ensuciado la solicitud -- y
 * sin DELETE, para siempre.
 */
public interface ImplantacionDocumentoImportacionService {
    List<ImplantacionDocumentoImportacionDto> listarPorSolicitud(Long solicitudId);

    /** Paso 1. Solo lectura: no toca la base. */
    PrevisualizacionImportacionDto previsualizar(ImportarDocumentosWordRequestDto dto);

    /** Paso 2. Guarda las filas ya verificadas. */
    List<ImplantacionDocumentoImportacionDto> confirmar(ConfirmarImportacionRequestDto dto);

    /** Upsert de UNA fila suelta, para editar algo despues de haber importado. */
    ImplantacionDocumentoImportacionDto guardar(ImplantacionDocumentoImportacionRequestDto dto);
}
