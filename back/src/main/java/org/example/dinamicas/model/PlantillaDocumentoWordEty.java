package org.example.dinamicas.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * PLANTILLA_DOCUMENTO_WORD: el .docx en blanco que el usuario se baja, llena y vuelve a
 * subir. Guarda los bytes del archivo, no las filas.
 *
 * Se guarda en base y no en el WAR a proposito: asi se cambia la plantilla sin redesplegar
 * el EAR, que es lo que se pidio ("guardar una plantilla word que se pueda descargar desde
 * el cliente web").
 *
 * ⚠️ LA PLANTILLA ES ESTATICA. No se genera a partir de CAT_DOCUMENTO ni se sincroniza con
 *    el: es un archivo subido, y su tabla de documentos es un volcado del catalogo hecho a
 *    mano en el momento en que alguien armo el .docx. Si se agregan filas a CAT_DOCUMENTO, el
 *    admin tiene que rehacer la plantilla y volver a subirla -- el sistema no lo hace solo y
 *    no avisa.
 *
 *    Es una decision, no un olvido: generarla sola obligaria a armar OOXML desde Java, que es
 *    justo la dependencia que se evito en LectorTablaDocx. Lo que SI esta cubierto es que la
 *    desincronizacion no haga dano callado: un documento que este en la plantilla pero no en
 *    el catalogo se rechaza en la previsualizacion, con su motivo y su numero de fila.
 *
 * `activa` existe porque no hay DELETE en este proyecto: para reemplazar una plantilla se
 * sube otra y la anterior queda inactiva, con su historia intacta.
 */
@Getter
@Setter
@Entity
@Table(name = "PLANTILLA_DOCUMENTO_WORD")
public class PlantillaDocumentoWordEty {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "plantilla_documento_word_seq")
    @SequenceGenerator(name = "plantilla_documento_word_seq",
            sequenceName = "PLANTILLA_DOCUMENTO_WORD_SEQ", allocationSize = 1)
    @Column(name = "ID_PLANTILLA")
    private Long id;

    @NotNull
    @Size(max = 200)
    @Column(name = "NOMBRE_ARCHIVO", nullable = false, length = 200)
    private String nombreArchivo;

    @NotNull
    @Lob
    @Column(name = "ARCHIVO", nullable = false)
    private byte[] archivo;

    @Column(name = "TAMANO_BYTES", nullable = false)
    private long tamanoBytes;

    @NotNull
    @Column(name = "FECHA_CARGA", nullable = false)
    private LocalDateTime fechaCarga;

    @Column(name = "ACTIVA", nullable = false)
    private boolean activa;

    public PlantillaDocumentoWordEty() {
    }
}
