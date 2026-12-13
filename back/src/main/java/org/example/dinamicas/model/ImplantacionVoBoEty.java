package org.example.dinamicas.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import org.example.estaticos.model.MiniFormEstEty;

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

    // ✅ El estado del Vo.Bo.: la revision humana, aparte de las tres banderas de arriba,
    // que las calcula el servidor. Son filas EXCLUSIVAS de MINIFORMEST con id >= 400
    // ("sin revisar", "en revision", "aprobado", "desaprobado"); el front corta por ese
    // numero (ID_ESTADO_VOBO_DESDE).
    //
    // NULLABLE a proposito, por dos motivos: create-or-extend-tables solo agrega columnas
    // -- una NOT NULL dejaria sin poder insertar a las filas de IMPL_VOBO que ya existen --
    // y porque el Vo.Bo. lo crea el recalculador como efecto de guardar un panel, sin que
    // nadie haya revisado nada todavia. null se lee como "sin revisar" en la pantalla.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_ESTADO")
    private MiniFormEstEty estado;
}
