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
import org.example.estaticos.model.MiniFormEstEty;
import org.example.estaticos.model.MiniFormRespEty;

@Getter
@Setter
@Entity
@Table(name = "IMPL_CHECKLIST")
public class ImplantacionChecklistEty {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "impl_checklist_seq")
    @SequenceGenerator(name = "impl_checklist_seq", sequenceName = "IMPL_CHECKLIST_SEQ", allocationSize = 1)
    @Column(name = "ID_IMPLANTACION_CHECKLIST")
    private Long id;

    // ⭐ LOS CUATRO SE LLAMAN COMO EN proyectoDebut (idImplantacion, idEtapaImplantacion,
    //    idEstado, idResponsable), y en su mismo orden, para que los dos archivos se lean
    //    igual. Antes eran solicitud/etapa/estado/responsable.
    //
    // ❗ LAS COLUMNAS NO CAMBIAN: las nombra el @JoinColumn, no el campo. Con
    //    create-or-extend-tables un rename de columna crearia la nueva VACIA y dejaria la
    //    vieja con los datos adentro, asi que el nombre de cable de la base se queda quieto.
    //    Alla la tabla es SOL_N_IMPLANTACION_CHECKLIST y las columnas van en minuscula; eso
    //    tampoco se toca por lo mismo.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_IMPLANTACION", nullable = false)
    private SolNImplantacionEty idImplantacion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_ETAPA_IMPLANTACION", nullable = false)
    private CatEtapaImplantacionEty idEtapaImplantacion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_MINIFORMEST", nullable = false)
    private MiniFormEstEty idEstado;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_MINIFORMRESP", nullable = false)
    private MiniFormRespEty idResponsable;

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
