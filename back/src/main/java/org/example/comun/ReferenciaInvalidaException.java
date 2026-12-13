package org.example.comun;

public class ReferenciaInvalidaException extends RuntimeException {
    public ReferenciaInvalidaException(String mensaje) {
        super(mensaje);
    }
}
