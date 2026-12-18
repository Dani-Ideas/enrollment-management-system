package org.example.dinamicas.model;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import org.example.estaticos.model.CatDocumentoEty;

/**
 * 🐯 SOL_R_IMPLANTACION_DOCUMENTO: que documentos del catalogo aplican a una solicitud y si
 * cada uno esta completo.
 *
 * ⭐ ES EL DDL REAL, ya no un supuesto. El proyecto real la define asi:
 *
 *     id_implantacion INT NOT NULL,
 *     id_documento    INT NOT NULL,
 *     completo        BIT NOT NULL,
 *     PRIMARY KEY (id_implantacion, id_documento),
 *     FK id_implantacion -> SOL_N_IMPLANTACION,
 *     FK id_documento    -> CAT_DOCUMENTO
 *
 * El prefijo SOL_R_ no es decorativo: en el proyecto real SOL_N_* son las tablas de entidad
 * y SOL_R_* las de relacion. Por eso conviven SOL_N_IMPLANTACION_DOCUMENTO (el panel 1:1,
 * que aca es IMPL_DOCUMENTO) y esta. Son dos tablas distintas, no una.
 *
 * ❗ ACA HABIA TRES COLUMNAS QUE NO EXISTEN: ID_MINIFORMEST, ID_ETAPA_IMPLANTACION y
 *    PROYECTO_TI. Las invente al no tener el DDL. La tabla real es una tabla de union pura:
 *    la unica columna propia es `completo`. PROYECTO_TI existe, pero en CAT_DOCUMENTO, que
 *    es el catalogo -- no en la relacion.
 *
 *    El Word SIGUE trayendo Estado y Etapa y el parser los SIGUE leyendo: viajan en la
 *    previsualizacion para que el usuario los vea, y mueren ahi. No tienen columna todavia.
 *    Cuando se sepa en que tabla van, el lugar para engancharlos es el servicio, no esta
 *    entidad.
 *
 * La clave compuesta se mantiene porque era correcta: una solicitud tiene como mucho UNA
 * fila por documento del catalogo, y eso hace que reimportar el mismo Word actualice en vez
 * de duplicar.
 */
@Getter
@Setter
@Entity
@Table(name = "SOL_R_IMPLANTACION_DOCUMENTO")
public class ImplantacionDocumentoImportacionEty {
    @EmbeddedId
    private ImplantacionDocumentoImportacionIdEty id;

    @MapsId("idImplantacion")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ID_IMPLANTACION", nullable = false)
    private SolNImplantacionEty solicitud;

    @MapsId("idDocumento")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ID_DOCUMENTO", nullable = false)
    private CatDocumentoEty documento;

    /** `completo BIT NOT NULL`: la unica columna propia de la tabla. */
    @Column(name = "COMPLETO", nullable = false)
    private boolean completo;

    public ImplantacionDocumentoImportacionEty() {
    }
}
