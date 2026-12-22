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
import org.example.estaticos.model.MiniFormEstEty;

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
 * ❗ ID_ESTADO YA NO CUELGA. Era la columna que el Word traia y que no se guardaba en ningun
 *    lado: el parser la leia, viajaba en la previsualizacion y moria ahi. Ahora es columna de
 *    esta tabla y es lo que este slice existe para guardar.
 *
 *    ETAPA y SOLUCION TI siguen colgando igual que antes: el parser los lee y viajan en la
 *    previsualizacion para que el usuario los vea, pero no tienen columna. Quedan para un
 *    cambio futuro. PROYECTO_TI existe, pero en CAT_DOCUMENTO, que es el catalogo -- no en la
 *    relacion.
 *
 * La clave compuesta se mantiene porque era correcta: una solicitud tiene como mucho UNA
 * fila por documento del catalogo, y eso hace que reimportar el mismo Word actualice en vez
 * de duplicar.
 */
@Getter
@Setter
@Entity
@Table(name = "SOL_R_IMPLANTACION_DOCUMENTO")
public class SolRImplantacionDocumentoEty {
    @EmbeddedId
    private SolRImplantacionDocumentoIdEty id;

    @MapsId("idImplantacion")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ID_IMPLANTACION", nullable = false)
    private SolNImplantacionEty solicitud;

    @MapsId("idDocumento")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ID_DOCUMENTO", nullable = false)
    private CatDocumentoEty documento;

    /**
     * `completo BIT NOT NULL`. Se sigue recibiendo y sigue viajando en la respuesta, pero el
     * service ya NO lo escribe: queda con el default de la fila. Se deja la columna porque es
     * NOT NULL en el DDL real y porque el front lo sigue mostrando.
     */
    @Column(name = "COMPLETO", nullable = false)
    private boolean completo;

    /**
     * 📍 FK al catalogo de estados, que es lo que esta fila existe para guardar.
     *
     * NULLABLE a proposito: `create-or-extend-tables` solo agrega columnas, y una NOT NULL
     * sobre una tabla que ya tiene filas las dejaria invalidas. Las filas importadas siempre
     * traen estado -- el service rechaza la fila cuyo texto no resuelva --, pero las que ya
     * estaban guardadas desde antes quedan en nulo.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_ESTADO")
    private MiniFormEstEty estado;

    public SolRImplantacionDocumentoEty() {
    }
}
