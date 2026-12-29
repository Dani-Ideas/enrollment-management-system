package org.example.dinamicas.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.example.estaticos.dto.CatEtapaImplantacionDto;
import org.example.estaticos.dto.MiniFormEstDto;
import org.example.estaticos.dto.MiniFormRespDto;

import java.io.Serializable;

public record ImplantacionChecklistRequestDto(
        @NotNull Long idImplantacion,
        @NotNull CatEtapaImplantacionDto idEtapaImplantacion,
        @NotNull MiniFormEstDto idEstado,
        @NotNull MiniFormRespDto idResponsable,
        @NotNull @Size(max = 100) String seccion,
        @NotNull @Size(max = 100) String actividad,
        @NotNull @Size(max = 100) String descripcion,
        @NotNull @Size(max = 100) String conexion,
        // ❗ @NotNull, igual que proyectoDebut. Antes era nullable y el front mandaba null
        //    en blanco; con el @NotNull de alla ese null era un 400 seguro al pasar el front.
        @NotNull @Size(max = 100) String comentario,
        // ⭐ El id de la FILA (ID_IMPLANTACION_CHECKLIST), opcional. Lo agrega proyectoDebut
        //    para no depender del idImplantacion al actualizar. El POST no lo manda y el PUT lo
        //    lleva en la ruta, asi que hoy viaja sin usarse: el mapper lo ignora en toEntity y
        //    en actualizarDesde, que hereda esa configuracion. NO sacarle ese ignore -- sin el,
        //    un POST con id adentro intentaria escribir la PK a mano.
        Long id
) implements Serializable {
}
