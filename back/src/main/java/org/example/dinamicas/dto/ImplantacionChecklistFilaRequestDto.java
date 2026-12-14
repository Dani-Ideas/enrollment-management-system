package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.example.estaticos.dto.CatEtapaImplantacionDto;
import org.example.estaticos.dto.MiniFormEstDto;
import org.example.estaticos.dto.MiniFormRespDto;

import java.io.Serializable;

// ⭐ Una fila de IMPL_CHECKLIST **sin** el ID_IMPLANTACION.
//
// Es el mismo cuerpo que ImplantacionChecklistRequestDto menos la FK al padre: en el envio
// agregado (ImplantacionVerificacionRequestDto) el id de la solicitud viaja UNA sola vez,
// en la raiz, y el servicio lo propaga a cada fila. Repetirlo en cada una era pedirle al
// cliente que sostuviera la integridad referencial a mano, y que mandara N veces el mismo
// dato para que el backend lo verificara N veces.
//
// El DTO viejo NO se toca: /v2/solicitudesImplChecklist sigue recibiendo filas sueltas con
// su idImplantacion adentro, porque esa ruta es la del contrato de produccion.
//
// Los catalogos siguen llegando como OBJETO bajo nombres que dicen "id"
// (idEstado: {idEstado, estado}). Es la incoherencia del contrato de produccion y se
// respeta tal cual: el mapper lee solo la PK de adentro.
public record ImplantacionChecklistFilaRequestDto(
        @NotNull CatEtapaImplantacionDto idEtapaImplantacion,
        @NotNull MiniFormEstDto idEstado,
        @NotNull MiniFormRespDto idResponsable,
        @NotNull @Size(max = 100) String seccion,
        @NotNull @Size(max = 100) String actividad,
        @NotNull @Size(max = 100) String descripcion,
        @NotNull @Size(max = 100) String conexion,
        @Size(max = 100) String comentario
) implements Serializable {
}
