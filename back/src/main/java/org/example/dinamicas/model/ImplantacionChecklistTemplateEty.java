package org.example.dinamicas.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import org.example.estaticos.model.CatTipoArquitecturaEty;

// 📋 PLANTILLAS DE CHECKLIST -- La entidad, ajustada al DDL real (PK compuesta
// orden+nombre+arquitectura).

@Getter
@Setter
@Entity
@IdClass(ImplantacionChecklistTemplateId.class)
@Table(name = "IMPL_CHECKLIST_TEMPLATE")
public class ImplantacionChecklistTemplateEty {
    @Id
    @Column(name = "ORDEN", nullable = false)
    private Integer orden;

    @Id
    @Size(max = 100)
    @Column(name = "NOMBRE", nullable = false)
    private String nombre;

    @Id
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ID_TIPO_ARQUITECTURA", nullable = false)
    private CatTipoArquitecturaEty tipoArquitectura;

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
}
