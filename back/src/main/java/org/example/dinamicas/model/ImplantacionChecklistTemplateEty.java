package org.example.dinamicas.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import org.example.estaticos.model.CatEtapaImplantacionEty;

// 📋 PLANTILLAS DE CHECKLIST -- La entidad, alineada a la forma de proyectoDebut.
//
// ⚠️ ESTA TABLA CAMBIO DE FORMA. Antes era PK compuesta (ORDEN, NOMBRE, ID_TIPO_ARQUITECTURA)
//    y agrupaba por tipo de arquitectura. La forma real agrupa por ETAPA DE IMPLANTACION,
//    tiene id propio y NO tiene NOMBRE (ver SolRImplantacionChecklistTemplateDto en el
//    front). Una "plantilla" es el conjunto de filas de una misma etapa, ordenadas por ORDEN.
//
// ❗ create-or-extend-tables NO renombra ni borra: no alcanza con redesplegar. Hay que correr
//    DOCUMENTATION/migracion-checklist-template-etapa.sql a mano o recrear la base, o la
//    tabla queda con la PK compuesta vieja y NOMBRE/ID_TIPO_ARQUITECTURA NOT NULL, que
//    rechazan todo insert nuevo.

@Getter
@Setter
@Entity
@Table(name = "IMPL_CHECKLIST_TEMPLATE")
public class ImplantacionChecklistTemplateEty {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "impl_checklist_template_seq")
    @SequenceGenerator(name = "impl_checklist_template_seq", sequenceName = "IMPL_CHECKLIST_TEMPLATE_SEQ", allocationSize = 1)
    @Column(name = "ID_IMPLANTACION_CHECKLIST_TEMPLATE")
    private Long id;

    // Posicion dentro de su etapa. Ya no es parte de la PK: lo asigna el service.
    @NotNull
    @Column(name = "ORDEN", nullable = false)
    private Integer orden;

    // 🔑 LO QUE AGRUPA LA PLANTILLA. Es la misma FK que lleva cada fila de IMPL_CHECKLIST,
    // asi que aplicar una plantilla es copiar sus filas con la etapa ya puesta.
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ID_ETAPA_IMPLANTACION", nullable = false)
    private CatEtapaImplantacionEty etapaImplantacion;

    @NotNull
    @Size(max = 100)
    @Column(name = "SECCION", nullable = false)
    private String seccion;

    @NotNull
    @Size(max = 100)
    @Column(name = "ACTIVIDAD", nullable = false)
    private String actividad;

    @NotNull
    @Size(max = 100)
    @Column(name = "DESCRIPCION", nullable = false)
    private String descripcion;

    @NotNull
    @Size(max = 100)
    @Column(name = "CONEXION", nullable = false)
    private String conexion;

    @Size(max = 100)
    @Column(name = "COMENTARIO")
    private String comentario;

    public ImplantacionChecklistTemplateEty() {
    }
}
