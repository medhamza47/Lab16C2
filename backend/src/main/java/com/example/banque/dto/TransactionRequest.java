package com.example.banque.dto;

import com.example.banque.entities.TypeTransaction;
import java.math.BigDecimal;

public record TransactionRequest(TypeTransaction type, BigDecimal montant, Long compteId) {}
