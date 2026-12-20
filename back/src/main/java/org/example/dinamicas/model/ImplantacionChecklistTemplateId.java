package org.example.dinamicas.model;

import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;

// 📋 PLANTILLAS DE CHECKLIST -- IdClass de la PK compuesta.

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class ImplantacionChecklistTemplateId implements Serializable {
    private Integer orden;
    private String nombre;
    private Long tipoArquitectura;
}
