package com.medinsight.patient.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Entity
@Table(name = "patients")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Patient {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    // Linked to User ID from Auth Service (Keycloak UUID)
    private String userId; 
    
    private String nom;
    private String prenom;
    private String email;
    private LocalDate dateNaissance;
    private String adresse;
    private String telephone;
}
