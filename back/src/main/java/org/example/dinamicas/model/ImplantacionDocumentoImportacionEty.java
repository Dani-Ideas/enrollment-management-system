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
import org.example.estaticos.model.CatEtapaImplantacionEty;
import org.example.estaticos.model.MiniFormEstEty;

/**
 * IMPL_DOCUMENTO_IMPORTACION: las filas que entraron desde el Word, colgadas de la solicitud.
 *
 * SUPUESTO, porque todavia no se sabe donde guarda esto el proyecto real: el nombre de la
 * tabla y su clave son una decision de aca. La clave es (ID_IMPLANTACION, ID_DOCUMENTO),
 * compuesta, porque CAT_DOCUMENTO define las filas que se esperan: una solicitud tiene como
 * mucho UNA fila por documento del catalogo. Eso hace que reimportar el mismo Word
 * actualice en vez de duplicar, que es lo que se quiere de una importacion.
 *
 * NO es IMPL_DOCUMENTO. Aquella es el panel 1:1 de la solicitud (completo + comentario);
 * esta es la grilla importada. Comparten la palabra "documento" y nada mas.
 *
 * `etapa` es la UNICA columna que puede venir vacia, tal como se pidio. Las demas son
 * obligatorias.
 */
@Getter
@Setter
@Entity
@Table(name = "IMPL_DOCUMENTO_IMPORTACION")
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

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ID_MINIFORMEST", nullable = false)
    private MiniFormEstEty estado;

    /** Nullable a proposito: es el unico campo que el usuario puede dejar en blanco. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_ETAPA_IMPLANTACION")
    private CatEtapaImplantacionEty etapa;

    /**
     * "Solución TI". Se guarda en la fila ademas de estar en CAT_DOCUMENTO porque el Word lo
     * trae como columna: esta fila es el registro de lo que se importo, y el catalogo puede
     * cambiar despues. Al importar, si la celda viene vacia se toma el valor del catalogo.
     */
    @Column(name = "PROYECTO_TI", nullable = false)
    private boolean proyectoTi;

    public ImplantacionDocumentoImportacionEty() {
    }
}
