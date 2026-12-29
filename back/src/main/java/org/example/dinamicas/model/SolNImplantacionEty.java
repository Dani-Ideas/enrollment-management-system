package org.example.dinamicas.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import org.example.estaticos.model.MiniFormAmbEty;
import org.example.estaticos.model.MiniFormEstEty;
import org.example.estaticos.model.MiniFormRespEty;
import org.example.estaticos.model.MiniFormSisEty;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Entity
@Table(name = "SOL_N_IMPLANTACION")
public class SolNImplantacionEty {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sol_n_implantacion_seq")
    @SequenceGenerator(name = "sol_n_implantacion_seq", sequenceName = "SOL_N_IMPLANTACION_SEQ", allocationSize = 1)
    @Column(name = "ID_IMPLANTACION")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_MINIFORMEST", nullable = false)
    private MiniFormEstEty estado;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_MINIFORMSIS", nullable = false)
    private MiniFormSisEty sistema;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_MINIFORMRESP_PROYECTO", nullable = false)
    private MiniFormRespEty responsableProyecto;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_MINIFORMRESP_DESARROLLO", nullable = false)
    private MiniFormRespEty responsableDesarrollo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_MINIFORMRESP_IMPLANTACION", nullable = false)
    private MiniFormRespEty responsableImplantacion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_MINIFORMAMB", nullable = false)
    private MiniFormAmbEty ambiente;

    @NotNull
    @Size(max = 255)
    @Column(name = "PROYECTO", nullable = false)
    private String proyecto;

    @NotNull
    @Size(max = 50)
    @Column(name = "VERSION", nullable = false)
    private String version;

    @Lob
    @Column(name = "DESCRIPCION")
    private String descripcion;

    @NotNull
    @Column(name = "FECHA_IMPLANTACION_PLANTEADA", nullable = false)
    private LocalDateTime fechaImplantacionPlanteada;

    @Column(name = "FECHA_IMPLANTACION_REAL")
    private LocalDateTime fechaImplantacionReal;

    @OneToMany(mappedBy = "solicitud", fetch = FetchType.LAZY)
    private List<ImplComponenteEty> componentes = new ArrayList<>();

    // mappedBy apunta al campo de la otra punta, que ahora se llama idImplantacion.
    @OneToMany(mappedBy = "idImplantacion", fetch = FetchType.LAZY)
    private List<ImplantacionChecklistEty> checklist = new ArrayList<>();

    @OneToMany(mappedBy = "solicitud", fetch = FetchType.LAZY)
    private List<ImplantacionPruebaEty> pruebas = new ArrayList<>();

    @OneToOne(mappedBy = "solicitud", fetch = FetchType.LAZY)
    private ImplantacionDocumentoEty documento;

    @OneToOne(mappedBy = "solicitud", fetch = FetchType.LAZY)
    private ImplantacionAvisoVersionEty avisoVersiones;

    @OneToOne(mappedBy = "solicitud", fetch = FetchType.LAZY)
    private ImplantacionVoBoEty voBo;
}
