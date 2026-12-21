package org.example.dinamicas.dto;

import org.example.estaticos.dto.CatDocumentoDto;
import org.example.estaticos.dto.MiniFormEstDto;

import java.io.Serializable;
import java.util.List;

/**
 * 🐯 Lo que la pantalla recibe despues de subir el Word: las filas que se chuparon de la tabla,
 * para que el usuario las VERIFIQUE antes de que toquen la base.
 *
 * NADA DE ESTO ESTA GUARDADO. Es el paso intermedio: el backend lee el .docx y devuelve lo
 * que entendio; el usuario compara contra su Word, corrige lo que haga falta y recien
 * entonces confirma. El guardado ocurre en la llamada siguiente (confirmar), no en esta.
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
        List<FilaLeida> filas
) implements Serializable {

    /**
     * Una fila tal como se leyo del Word.
     *
     * ⭐ VIVE DENTRO DE LA PREVISUALIZACION A PROPOSITO. `estado`, `etapa` y `solucionTi` se
     *    leen del documento pero NO tienen columna en SOL_R_IMPLANTACION_DOCUMENTO, asi que
     *    anidar este record aca -- en vez de reutilizar el DTO de la fila persistida -- hace
     *    estructuralmente imposible que se filtren al guardado: el camino a la base pasa por
     *    SolRImplantacionDocumentoRequestDto, que no los tiene.
     *
     *    Van como TEXTO CRUDO, sin resolver contra ningun catalogo, y por eso tampoco pueden
     *    hacer que una fila se rechace. Resolverlos seria validar -- y hacer fallar -- datos
     *    que despues se tiran. Cuando se sepa donde se guardan, ahi se resuelven.
     */
    public record FilaLeida(
            CatDocumentoDto documento,
            boolean completo,
            MiniFormEstDto estado,
            String etapa,
            String solucionTi
    ) implements Serializable {
    }

    public record FilaRechazada(
            int numeroFila,
            String documento,
            String motivo
    ) implements Serializable {
    }
}
