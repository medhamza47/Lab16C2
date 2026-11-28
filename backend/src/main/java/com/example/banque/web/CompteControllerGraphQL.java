package com.example.banque.web;

import com.example.banque.dto.CompteRequest;
import com.example.banque.dto.TransactionRequest;
import com.example.banque.entities.Compte;
import com.example.banque.entities.Transaction;
import com.example.banque.entities.TypeCompte;
import com.example.banque.entities.TypeTransaction;
import com.example.banque.repositories.CompteRepository;
import com.example.banque.repositories.TransactionRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.graphql.data.method.annotation.SchemaMapping;
import org.springframework.stereotype.Controller;
import org.springframework.transaction.annotation.Transactional;

@Controller
public class CompteControllerGraphQL {
    private final CompteRepository comptes;
    private final TransactionRepository transactions;

    public CompteControllerGraphQL(CompteRepository comptes, TransactionRepository transactions) {
        this.comptes = comptes;
        this.transactions = transactions;
    }

    public record SoldeStats(int count, BigDecimal sum, BigDecimal average) {}
    public record TransactionStats(int count, BigDecimal sumDepots, BigDecimal sumRetraits) {}

    @QueryMapping
    public List<Compte> allComptes() {
        return comptes.findAll(Sort.by("id"));
    }

    @QueryMapping
    public Compte compteById(@Argument Long id) {
        return comptes.findById(id).orElse(null);
    }

    @QueryMapping
    public List<Compte> findCompteByType(@Argument TypeCompte type) {
        return comptes.findByTypeOrderByIdAsc(type);
    }

    @QueryMapping
    public SoldeStats totalSolde() {
        List<Compte> liste = allComptes();
        BigDecimal sum = liste.stream().map(Compte::getSolde).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal average = liste.isEmpty() ? BigDecimal.ZERO
                : sum.divide(BigDecimal.valueOf(liste.size()), 2, RoundingMode.HALF_UP);
        return new SoldeStats(liste.size(), sum, average);
    }

    @MutationMapping
    public Compte saveCompte(@Argument CompteRequest compte) {
        BigDecimal solde = montantValide(compte.solde());
        LocalDate date = LocalDate.now();
        if (compte.dateCreation() != null && !compte.dateCreation().isBlank()) {
            try {
                date = LocalDate.parse(compte.dateCreation());
            } catch (DateTimeParseException ex) {
                throw new IllegalArgumentException("La date doit être au format AAAA-MM-JJ.");
            }
        }
        return comptes.save(new Compte(null, solde, date, compte.type()));
    }

    @MutationMapping
    @Transactional
    public boolean deleteCompte(@Argument Long id) {
        Compte compte = compteVerrouille(id);
        if (transactions.existsByCompteId(id)) {
            throw new IllegalArgumentException("Ce compte possède un historique de transactions.");
        }
        comptes.delete(compte);
        return true;
    }

    @MutationMapping
    @Transactional
    public Transaction addTransaction(@Argument TransactionRequest transactionRequest) {
        BigDecimal montant = montantValide(transactionRequest.montant());
        if (montant.signum() == 0) {
            throw new IllegalArgumentException("Le montant doit être supérieur à zéro.");
        }

        Compte compte = compteVerrouille(transactionRequest.compteId());
        TypeTransaction type = transactionRequest.type();
        BigDecimal nouveauSolde = type == TypeTransaction.DEPOT
                ? compte.getSolde().add(montant)
                : compte.getSolde().subtract(montant);

        if (nouveauSolde.signum() < 0) {
            throw new IllegalArgumentException("Solde insuffisant pour ce retrait.");
        }
        if (nouveauSolde.precision() > 18) {
            throw new IllegalArgumentException("Le solde dépasse le maximum autorisé.");
        }
        compte.setSolde(nouveauSolde);
        return transactions.save(new Transaction(type, montant, Instant.now(), compte));
    }

    @QueryMapping
    public List<Transaction> allTransactions() {
        return transactions.findAllByOrderByDateDescIdDesc();
    }

    @QueryMapping
    public List<Transaction> compteTransactions(@Argument Long id) {
        return transactions.findByCompteIdOrderByDateDescIdDesc(id);
    }

    @QueryMapping
    public TransactionStats transactionStats() {
        List<Transaction> liste = allTransactions();
        BigDecimal depots = BigDecimal.ZERO;
        BigDecimal retraits = BigDecimal.ZERO;
        for (Transaction transaction : liste) {
            if (transaction.getType() == TypeTransaction.DEPOT) {
                depots = depots.add(transaction.getMontant());
            } else {
                retraits = retraits.add(transaction.getMontant());
            }
        }
        return new TransactionStats(liste.size(), depots, retraits);
    }

    @SchemaMapping(typeName = "Compte", field = "dateCreation")
    public String dateCreation(Compte compte) {
        return compte.getDateCreation().toString();
    }

    @SchemaMapping(typeName = "Transaction", field = "date")
    public String date(Transaction transaction) {
        return transaction.getDate().toString();
    }

    private Compte compteVerrouille(Long id) {
        return comptes.findForUpdate(id)
                .orElseThrow(() -> new IllegalArgumentException("Compte introuvable."));
    }

    private BigDecimal montantValide(BigDecimal valeur) {
        if (valeur == null || valeur.signum() < 0 || valeur.stripTrailingZeros().scale() > 2
                || valeur.compareTo(new BigDecimal("1000000000")) > 0) {
            throw new IllegalArgumentException("Saisissez un montant entre 0 et 1 000 000 000, avec deux décimales au maximum.");
        }
        return valeur.setScale(2);
    }
}
