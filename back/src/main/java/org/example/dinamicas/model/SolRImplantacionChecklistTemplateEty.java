package org.example.dinamicas.model;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import org.example.estaticos.model.CatEtapaImplantacionEty;

import java.io.Serializable;

/**
 * 📋 SOL_R_IMPLANTACION_CHECKLIST_TEMPLATE: las filas de checklist precargadas, para no
 * escribir cada actividad desde cero en cada solicitud.
 *
 * ⭐ ES EL DDL REAL, ya no un supuesto. Antes esta tabla se llamaba IMPL_CHECKLIST_TEMPLATE
 *    y tuvo dos formas inventadas: primero PK (ORDEN, NOMBRE, ID_TIPO_ARQUITECTURA) y despues
 *    un id propio simple. Ninguna existia. La real es esta.
 *
 * El prefijo SOL_R_ no es decorativo: SOL_N_* son las tablas de entidad y SOL_R_* las de
 * relacion, igual que en SolRImplantacionDocumentoEty.
 *
 * La etapa NO forma parte de la clave: cada fila la lleva como FK, y la pantalla agrupa por
 * ella para ofrecer "la plantilla de Pre-implantacion", "la de Rollback", etc.
 *
 * ❗ create-or-extend-tables NO renombra ni borra: redesplegar no alcanza. Hay que correr
 *    DOCUMENTATION/migracion-checklist-template-solr.sql, o la tabla vieja queda ahi con sus
 *    columnas NOT NULL y la nueva nace vacia al lado.
 */
@Getter
@Setter
@Entity
@Table(name = "SOL_R_IMPLANTACION_CHECKLIST_TEMPLATE")
public class SolRImplantacionChecklistTemplateEty implements Serializable {
    @EmbeddedId
    private SolRImplantacionChecklistTemplateIdEty id;

    // Alla el campo se llama idEtapaImplantacion aunque su tipo sea la entidad del catalogo,
    // no el id. Se conserva el nombre de alla.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_etapa_implantacion", nullable = false)
    private CatEtapaImplantacionEty idEtapaImplantacion;

    @NotNull
    @Size(max = 100)
    @Column(name = "seccion", nullable = false, length = 100)
    private String seccion;

    @NotNull
    @Size(max = 100)
    @Column(name = "actividad", nullable = false, length = 100)
    private String actividad;

    @NotNull
    @Size(max = 100)
    @Column(name = "descripcion", nullable = false, length = 100)
    private String descripcion;

    @NotNull
    @Size(max = 100)
    @Column(name = "conexion", nullable = false, length = 100)
    private String conexion;

    // ⚠️ Alla es nullable = false pero SIN @NotNull: la columna no acepta null y la validacion
    // no lo exige, asi que un comentario vacio tiene que llegar como "" y no como null. El
    // service lo normaliza.
    @Size(max = 100)
    @Column(name = "comentario", nullable = false, length = 100)
    private String comentario;

    public SolRImplantacionChecklistTemplateEty() {
    }
}
