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
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import org.example.estaticos.model.CatTipoPruebaEty;
import org.example.estaticos.model.MiniFormEstEty;

@Getter
@Setter
@Entity
@Table(name = "IMPL_PRUEBAS",
        uniqueConstraints = @UniqueConstraint(name = "UK_IMPL_PRUEBAS_IMPL_TIPO",
                columnNames = {"ID_IMPLANTACION", "ID_TIPO_PRUEBA"}))
public class ImplantacionPruebaEty {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "impl_pruebas_seq")
    @SequenceGenerator(name = "impl_pruebas_seq", sequenceName = "IMPL_PRUEBAS_SEQ", allocationSize = 1)
    @Column(name = "ID_IMPLANTACION_PRUEBA")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_IMPLANTACION", nullable = false)
    private SolNImplantacionEty solicitud;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_TIPO_PRUEBA", nullable = false)
    private CatTipoPruebaEty tipoPrueba;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_MINIFORMEST", nullable = false)
    private MiniFormEstEty estado;

    @NotNull
    @Size(max = 100)
    @Column(name = "RUTA", nullable = false)
    private String ruta;

    @NotNull
    @Size(max = 100)
    @Column(name = "ALCANCE", nullable = false)
    private String alcance;

    @NotNull
    @Size(max = 100)
    @Column(name = "RESULTADO", nullable = false)
    private String resultado;

    @NotNull
    @Size(max = 100)
    @Column(name = "COMENTARIO", nullable = false)
    private String comentario;
}
