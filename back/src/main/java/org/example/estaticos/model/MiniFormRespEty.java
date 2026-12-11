package org.example.estaticos.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "MINIFORMRESP")
public class MiniFormRespEty {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "miniformresp_seq")
    @SequenceGenerator(name = "miniformresp_seq", sequenceName = "MINIFORMRESP_SEQ", allocationSize = 1)
    @Column(name = "ID_MINIFORMRESP")
    private Long id;

    @NotNull
    @Size(max = 255)
    @Column(name = "NOMBRE_LARGO", nullable = false)
    private String nombreLargo;

    // 📧 CORREO: la direccion a la que se le avisan las implantaciones donde esta persona
    // es responsable (ver dinamicas/ejb/NotificacionImplantacionServiceImpl).
    //
    // NULLABLE a proposito, por dos razones:
    //
    //   - create-or-extend-tables solo CREA y AGREGA, nunca renombra ni dropea. Una columna
    //     nueva NOT NULL sobre una MINIFORMRESP que ya tiene filas haria que EclipseLink la
    //     agregue y que despues todo insert y update muera sin decir por que. Nullable se
    //     agrega sin tocar las filas existentes;
    //   - un responsable sin correo es un caso normal, no un error: su solicitud
    //     simplemente no genera aviso para el (ver ResultadoCorreo.sinDestinatarios()).
    //
    // El valor se carga en la base, no en el codigo: ver DOCUMENTATION/correo-implantacion.md
    // para el UPDATE con el placeholder correoEjemplo@correo.com.
    @Email
    @Size(max = 255)
    @Column(name = "CORREO")
    private String correo;

    public MiniFormRespEty() {
    }
}
