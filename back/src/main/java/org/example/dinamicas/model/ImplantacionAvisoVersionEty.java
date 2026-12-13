package org.example.dinamicas.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "IMPL_AVISO_VERSIONES")
public class ImplantacionAvisoVersionEty {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "impl_aviso_versiones_seq")
    @SequenceGenerator(name = "impl_aviso_versiones_seq", sequenceName = "IMPL_AVISO_VERSIONES_SEQ", allocationSize = 1)
    @Column(name = "ID_IMPLANTACION_AVISO_VERSIONES")
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_IMPLANTACION", nullable = false, unique = true)
    private SolNImplantacionEty solicitud;

    @NotNull
    @Size(max = 100)
    @Column(name = "REPORTE", nullable = false)
    private String reporte;
}
