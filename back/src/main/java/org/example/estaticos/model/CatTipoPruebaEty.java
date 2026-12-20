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

@Getter
@Setter
@Entity
@Table(name = "CAT_TIPO_PRUEBA")
public class CatTipoPruebaEty {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "cat_tipo_prueba_seq")
    @SequenceGenerator(name = "cat_tipo_prueba_seq", sequenceName = "CAT_TIPO_PRUEBA_SEQ", allocationSize = 1)
    @Column(name = "ID_TIPO_PRUEBA")
    private Long id;

    @NotNull
    @Size(max = 100)
    @Column(name = "NOMBRE", nullable = false)
    private String nombre;

    public CatTipoPruebaEty() {
    }
}
