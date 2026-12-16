package org.example.dinamicas.dto;

import java.io.Serializable;
import java.util.List;

/**
 * Lo que la pantalla recibe despues de subir el Word: las filas que se chuparon de la tabla,
 * para que el usuario las VERIFIQUE antes de que toquen la base.
 *
 * NADA DE ESTO ESTA GUARDADO. Es el paso intermedio: el backend lee el .docx, resuelve cada
 * celda contra los catalogos y devuelve el resultado; el usuario compara contra su Word,
 * corrige lo que haga falta y recien entonces confirma. El guardado ocurre en la llamada
 * siguiente (confirmar), no en esta.
 *
 * Tampoco se guarda el .docx que subio el usuario: de el solo salen los datos. El unico Word
 * que vive en base es la PLANTILLA en blanco que se descarga.
 *
 * `rechazadas` son las filas que no se pudieron resolver. Van aparte y con el numero de fila
 * tal como se ve en el Word (el encabezado cuenta como fila 1), que es lo unico que le sirve
 * al usuario para encontrarlas.
 */
public record PrevisualizacionImportacionDto(
        int filasLeidas,
        int validas,
        List<FilaRechazada> rechazadas,
        List<ImplantacionDocumentoImportacionDto> filas
) implements Serializable {

    public record FilaRechazada(
            int numeroFila,
            String documento,
            String motivo
    ) implements Serializable {
    }
}
