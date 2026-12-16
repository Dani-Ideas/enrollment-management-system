package org.example.dinamicas.dto;

import org.example.estaticos.dto.CatTipoPruebaDto;
import org.example.estaticos.dto.MiniFormEstDto;

import java.io.Serializable;

/**
 * ❗ SIN `id`. IMPL_PRUEBAS no tiene PK sustituta: su clave es (idImplantacion, idTipoPrueba)
 *    y los dos campos ya estan aca. El `Long id` que habia antes era la columna
 *    ID_IMPLANTACION_PRUEBA, que no existe en la tabla real.
 */
public record ImplantacionPruebaDto(
        Long idImplantacion,
        CatTipoPruebaDto idTipoPrueba,
        MiniFormEstDto idEstado,
        String ruta,
        String alcance,
        String resultado,
        String comentario
) implements Serializable {
}
