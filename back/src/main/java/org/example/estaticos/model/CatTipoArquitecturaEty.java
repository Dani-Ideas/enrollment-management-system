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

// 📋 PLANTILLAS DE CHECKLIST -- Catalogo por el que se agrupan las plantillas (la tabla ya existia).

@Getter
@Setter
@Entity
@Table(name = "CAT_TIPO_ARQUITECTURA")
public class CatTipoArquitecturaEty {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "cat_tipo_arquitectura_seq")
    @SequenceGenerator(name = "cat_tipo_arquitectura_seq", sequenceName = "CAT_TIPO_ARQUITECTURA_SEQ", allocationSize = 1)
    @Column(name = "ID_TIPO_ARQUITECTURA")
    private Long id;

    @NotNull
    @Size(max = 100)
    @Column(name = "NOMBRE", nullable = false)
    private String nombre;

    public CatTipoArquitecturaEty() {
    }
}
