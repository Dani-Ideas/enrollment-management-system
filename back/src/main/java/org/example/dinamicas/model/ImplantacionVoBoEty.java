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
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "IMPL_VOBO")
public class ImplantacionVoBoEty {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "impl_vobo_seq")
    @SequenceGenerator(name = "impl_vobo_seq", sequenceName = "IMPL_VOBO_SEQ", allocationSize = 1)
    @Column(name = "ID_IMPLANTACION_VOBO")
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_IMPLANTACION", nullable = false, unique = true)
    private SolNImplantacionEty solicitud;

    @Column(name = "PRUEBAS", nullable = false)
    private boolean pruebas = false;

    @Column(name = "CHECKLIST", nullable = false)
    private boolean checklist = false;

    @Column(name = "DOCUMENTACION", nullable = false)
    private boolean documentacion = false;
}
