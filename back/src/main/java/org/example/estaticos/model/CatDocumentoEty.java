package org.example.estaticos.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * 🐯 CAT_DOCUMENTO: el catalogo de documentos que se esperan.
 *
 * NO confundir con ImplantacionDocumentoEty (IMPL_DOCUMENTO). Los CAT_* son cosas ya
 * prehechas; IMPL_DOCUMENTO es el documento real de una solicitud, con su `completo` y su
 * comentario. Son dos tablas distintas y no se tocan.
 *
 * Esta tabla define QUE FILAS son validas en una importacion: el Word que sube el usuario
 * solo puede traer valores de `documento` que ya esten aca. No se dan de alta documentos
 * nuevos desde la importacion.
 *
 * DDL de origen (SQL Server): id_documento INT NOT NULL, documento VARCHAR(200) NOT NULL,
 * proyecto_ti BIT NOT NULL, PK NONCLUSTERED (id_documento).
 */
@Getter
@Setter
@Entity
@Table(name = "CAT_DOCUMENTO")
public class CatDocumentoEty {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "cat_documento_seq")
    @SequenceGenerator(name = "cat_documento_seq", sequenceName = "CAT_DOCUMENTO_SEQ", allocationSize = 1)
    @Column(name = "ID_DOCUMENTO")
    private Long id;

    @NotNull
    @Size(max = 200)
    @Column(name = "DOCUMENTO", nullable = false, length = 200)
    private String documento;

    /** `proyecto_ti BIT NOT NULL`. En la pantalla y en el Word se llama "Solución TI". */
    @Column(name = "PROYECTO_TI", nullable = false)
    private boolean proyectoTi;

    public CatDocumentoEty() {
    }
}
