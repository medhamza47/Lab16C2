package com.example.banque.dto;

import com.example.banque.entities.TypeCompte;
import java.math.BigDecimal;

public record CompteRequest(BigDecimal solde, String dateCreation, TypeCompte type) {}
