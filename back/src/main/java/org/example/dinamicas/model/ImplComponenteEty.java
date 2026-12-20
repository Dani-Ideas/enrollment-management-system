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

@Getter
@Setter
@Entity
@Table(name = "IMPL_COMPONENTE")
public class ImplComponenteEty {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "impl_componente_seq")
    @SequenceGenerator(name = "impl_componente_seq", sequenceName = "IMPL_COMPONENTE_SEQ", allocationSize = 1)
    @Column(name = "ID_IMPLANTACION_COMPONENTE")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_IMPLANTACION", nullable = true)
    private SolNImplantacionEty solicitud;

    @NotNull
    @Size(max = 100)
    @Column(name = "NOMBRE", nullable = false, length = 100)
    private String nombre;

    @NotNull
    @Size(max = 100)
    @Column(name = "VERSION", nullable = false, length = 100)
    private String version;

    @NotNull
    @Size(max = 100)
    @Column(name = "DESCRIPCION", nullable = false, length = 100)
    private String descripcion;
}
