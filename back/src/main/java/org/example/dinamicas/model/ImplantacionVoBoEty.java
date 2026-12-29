package org.example.dinamicas.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "IMPL_VOBO")
public class ImplantacionVoBoEty {

    // ⭐ CLAVE PRIMARIA COMPARTIDA: en la tabla real ID_IMPLANTACION_VOBO es PK **y** FK a
    // la implantacion al mismo tiempo -- UNA SOLA COLUMNA. El Vo.Bo. no tiene identidad
    // propia: existe por la solicitud y se muere con ella, asi que no hay secuencia ni
    // columna ID_IMPLANTACION aparte. El id lo copia @MapsId desde la relacion.
    //
    // ❗ El @Id NO lleva @Column: la columna la nombra el @JoinColumn de abajo. Declararla
    //    en los dos lados deja dos mappings escribibles sobre la misma columna y
    //    EclipseLink falla al desplegar.
    //
    // ❗ No hay que setear el id a mano NUNCA. Se setea la solicitud y JPA deriva el id de
    //    ahi; un setId() previo al insert lo pisa igual.
    @Id
    private Long id;

    @MapsId
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ID_IMPLANTACION_VOBO")
    private SolNImplantacionEty solicitud;

    @Column(name = "PRUEBAS", nullable = false)
    private boolean pruebas = false;

    @Column(name = "CHECKLIST", nullable = false)
    private boolean checklist = false;

    @Column(name = "DOCUMENTACION", nullable = false)
    private boolean documentacion = false;

    // ❗ NO HAY ESTADO, y esto NO cambio. La tabla sigue siendo el id y los tres booleanos
    //    de arriba. Hubo un @ManyToOne a MINIFORMEST ("sin revisar"/"en revision"/
    //    "aprobado"/"desaprobado", ids >= 400) que era invencion de la imitacion: ese tramo
    //    del catalogo no existe y no se reintrodujo.
    //
    // ⚠️ LO QUE SI CAMBIO: las tres banderas ya NO las calcula nadie. Antes las derivaba
    //    ImplantacionVoBoRecalculador desde las filas del checklist, las pruebas y el
    //    documento, y por eso aca decia "no hay revision humana que guardar". Hoy cada una
    //    es una FIRMA: la pone una persona con el boton de "Dar visto bueno" del panel, y
    //    se firman en cascada (checklist -> pruebas -> documentacion). El recalculador se
    //    borro y la regla vive en ImplantacionVoBoServiceImpl.exigirCascada().
    //
    //    La revision humana volvio, pero sobre estas tres columnas: sigue sin hacer falta
    //    una columna de estado, y ESA es la que no hay que reintroducir.
}
