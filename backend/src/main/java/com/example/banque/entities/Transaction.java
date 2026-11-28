package com.example.banque.entities;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "operations_bancaires")
@Getter
@NoArgsConstructor
public class Transaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeTransaction type;

    @Column(precision = 18, scale = 2, nullable = false)
    private BigDecimal montant;

    @Column(nullable = false)
    private Instant date;

    @ManyToOne(optional = false)
    private Compte compte;

    public Transaction(TypeTransaction type, BigDecimal montant, Instant date, Compte compte) {
        this.type = type;
        this.montant = montant;
        this.date = date;
        this.compte = compte;
    }
}
