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

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_IMPLANTACION", nullable = false)
    private SolNImplantacionEty solicitud;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_MINIFORMEST", nullable = false)
    private MiniFormEstEty estado;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_MINIFORMRESP", nullable = false)
    private MiniFormRespEty responsable;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_ETAPA_IMPLANTACION", nullable = false)
    private CatEtapaImplantacionEty etapa;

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
