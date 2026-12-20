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

    // 📧 CORREO: la direccion a la que se le avisan las implantaciones donde esta persona es
    // responsable (ver dinamicas/ejb/NotificacionImplantacionServiceImpl).
    @Email
    @Size(max = 255)
    @Column(name = "CORREO")
    private String correo;

    @Column(name = "ID_TIPO_ROL")
    private Long idTipoRol;

    @Column(name = "ACTIVO")
    private Boolean activo;

    public MiniFormRespEty() {
    }
}
