package org.example.dinamicas.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "IMPL_DOCUMENTO")
public class ImplantacionDocumentoEty {

    // ⭐ CLAVE PRIMARIA COMPARTIDA, igual que ImplantacionVoBoEty: ID_IMPLANTACION_DOCUMENTO
    // es PK **y** FK a la implantacion al mismo tiempo, una sola columna, sin secuencia ni
    // ID_IMPLANTACION aparte. Ver el comentario largo de ImplantacionVoBoEty.
    @Id
    private Long id;

    @MapsId
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_IMPLANTACION_DOCUMENTO")
    private SolNImplantacionEty solicitud;

    @Column(name = "COMPLETO", nullable = false)
    private boolean completo = false;

    @NotNull
    @Size(max = 100)
    @Column(name = "COMENTARIO", nullable = false)
    private String comentario;
}
