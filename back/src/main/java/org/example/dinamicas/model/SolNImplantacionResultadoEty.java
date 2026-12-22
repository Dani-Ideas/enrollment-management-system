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

import java.time.LocalDateTime;

/**
 * 🪓 Historial de cambios de estado de una implantacion (tabla SOL_N_IMPLANTACION_RESULTADO).
 *
 * El estado VIGENTE no vive aca: vive en SOL_N_IMPLANTACION.ID_ESTADO, que es FK a MINIFORMEST.
 * Esta tabla es el registro de cada cambio, y guarda el estado como TEXTO, no como FK: es una
 * foto del nombre al momento del cambio, asi el historial sigue leyendose igual aunque despues
 * se renombre o se borre la fila del catalogo.
 */
@Getter
@Setter
@Entity
@Table(name = "SOL_N_IMPLANTACION_RESULTADO")
public class SolNImplantacionResultadoEty {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sol_n_implantacion_resultado_seq")
    @SequenceGenerator(name = "sol_n_implantacion_resultado_seq",
            sequenceName = "SOL_N_IMPLANTACION_RESULTADO_SEQ", allocationSize = 1)
    @Column(name = "ID_IMPLANTACION_RESULTADO")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_IMPLANTACION", nullable = false)
    private SolNImplantacionEty solicitud;

    @NotNull
    @Size(max = 30)
    @Column(name = "ESTADO", nullable = false, length = 30)
    private String estado;

    @NotNull
    @Size(max = 100)
    @Column(name = "COMENTARIO", nullable = false, length = 100)
    private String comentario;

    // No esta en el DDL del proyecto real todavia: se agrego aca porque la pantalla pide ver
    // la hora del cambio. Alla hay que agregar la columna antes del traspaso.
    @NotNull
    @Column(name = "FECHA_REGISTRO", nullable = false)
    private LocalDateTime fechaRegistro;
}
