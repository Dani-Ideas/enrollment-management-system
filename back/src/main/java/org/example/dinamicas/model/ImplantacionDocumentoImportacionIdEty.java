package org.example.dinamicas.model;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;

/**
 * 🐯 Clave primaria de SOL_R_IMPLANTACION_DOCUMENTO: (ID_IMPLANTACION, ID_DOCUMENTO).
 *
 * Misma forma que SolNImplantacionPruebasIdEty. Sin @Column: las columnas las nombran los
 * @JoinColumn de las relaciones que cada campo mapea con @MapsId.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
@Embeddable
public class ImplantacionDocumentoImportacionIdEty implements Serializable {
    private Long idImplantacion;
    private Long idDocumento;
}
