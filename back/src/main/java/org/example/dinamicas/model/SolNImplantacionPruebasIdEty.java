package org.example.dinamicas.model;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;

/**
 * La clave primaria compuesta de IMPL_PRUEBAS: (ID_IMPLANTACION, ID_TIPO_PRUEBA).
 *
 * Es @Embeddable y se usa con @EmbeddedId + @MapsId, que es la forma de proyectoDebut.
 * Antes de esto el repo probo con @IdClass, que resuelve lo mismo pero no es lo que usa
 * produccion y obliga a repetir los campos de la clave en la entidad.
 *
 * El nombre del segundo campo es idTipoPrueva, con v, porque asi se llama en produccion y
 * @MapsId("idTipoPrueva") tiene que coincidir con el. No se serializa a JSON en ningun lado
 * -- los DTO exponen idTipoPrueba, bien escrito -- asi que la errata no sale de la entidad.
 *
 * Los dos campos van SIN @Column a proposito. Quien nombra las columnas es el @JoinColumn de
 * la relacion que cada uno mapea en la entidad (@MapsId("idImplantacion") ->
 * ID_IMPLANTACION, @MapsId("idTipoPrueva") -> ID_TIPO_PRUEBA). Declararlas dos veces es lo
 * que hace que algun proveedor se queje de "multiple writable mappings" sobre la misma
 * columna.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
@Embeddable
public class SolNImplantacionPruebasIdEty implements Serializable {
    private Long idImplantacion;
    private Long idTipoPrueva;
}
