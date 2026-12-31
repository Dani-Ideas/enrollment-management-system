package org.example.dinamicas.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.SequenceGenerator;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;

/**
 * 📋 Clave primaria de SOL_R_IMPLANTACION_CHECKLIST_TEMPLATE: (id_checklist_templante, orden).
 *
 * ⭐ ES EL DDL REAL. El typo de "templante" es de alla y se conserva a proposito: la columna
 *    se llama asi en produccion.
 *
 * El id es POR FILA, no por plantilla: cada fila tiene el suyo y ORDEN solo la posiciona.
 * Eso hace que ORDEN sea redundante dentro de la clave, pero la PK es compuesta alla y se
 * respeta.
 *
 * ⚠️ Alla el id lo genera @MaxIdGenerator, una anotacion propia de proyectoDebut que no existe
 *    en este repo. Aca va por secuencia, que es lo que usa el resto del proyecto.
 *
 * ❗ @GeneratedValue dentro de un @EmbeddedId NO lo garantiza la especificacion (solo exige
 *    soportarlo en claves simples) y Hibernate directamente no lo soporta. EclipseLink, que es
 *    el provider de este proyecto, si lo resuelve. Si algun dia se cambia de provider, el id
 *    pasa a asignarse en el service.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
@Embeddable
public class SolRImplantacionChecklistTemplateIdEty implements Serializable {
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sol_r_impl_checklist_template_seq")
    @SequenceGenerator(name = "sol_r_impl_checklist_template_seq", sequenceName = "SOL_R_IMPL_CHECKLIST_TEMPLATE_SEQ", allocationSize = 1)
    @Column(name = "id_checklist_templante", nullable = false)
    private Integer id;

    @Column(name = "orden", nullable = false)
    private Integer orden;
}
