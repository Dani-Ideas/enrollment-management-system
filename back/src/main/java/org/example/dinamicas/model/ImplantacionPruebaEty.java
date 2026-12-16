package org.example.dinamicas.model;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import org.example.estaticos.model.CatTipoPruebaEty;
import org.example.estaticos.model.MiniFormEstEty;

/**
 * IMPL_PRUEBAS. Su clave primaria es COMPUESTA: (ID_IMPLANTACION, ID_TIPO_PRUEBA).
 *
 * En proyectoDebut esta entidad se llama SolNImplantacionPruebasEty y es casi igual a esta;
 * la clave vive en SolNImplantacionPruebasIdEty, que es el @Embeddable de al lado.
 *
 * Antes la entidad declaraba una PK sustituta ID_IMPLANTACION_PRUEBA con la secuencia
 * IMPL_PRUEBAS_SEQ y dejaba la pareja como @UniqueConstraint. Era incorrecto: la tabla real
 * no tiene esa columna, y la pareja no es un UNIQUE sino la clave.
 *
 * Consecuencia practica, y no es menor: el TIPO DE PRUEBA es parte de la identidad de la
 * fila. Cambiarselo a una fila ya guardada no es un UPDATE, es borrar una fila y crear otra
 * -- y en este proyecto no hay DELETE. Por eso la pantalla bloquea el select de tipo en
 * cuanto la fila se guardo (ver CampoRegistroPruebas.tsx).
 *
 * El estado sigue siendo MiniFormEstEty (columna ID_MINIFORMEST) y no CatEstadoEty, que es
 * como lo llama produccion: en este repo los cuatro catalogos chicos son MINIFORM{EST,SIS,
 * RESP,AMB} y renombrar uno solo aca lo dejaria distinto del resto de los paneles.
 */
@Getter
@Setter
@Entity
@Table(name = "IMPL_PRUEBAS")
public class ImplantacionPruebaEty {
    @EmbeddedId
    private SolNImplantacionPruebasIdEty id;

    @MapsId("idImplantacion")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ID_IMPLANTACION", nullable = false)
    private SolNImplantacionEty solicitud;

    @MapsId("idTipoPrueva")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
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
