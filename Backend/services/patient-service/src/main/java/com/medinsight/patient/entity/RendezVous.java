package com.medinsight.patient.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "rendez_vous")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RendezVous {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private LocalDateTime date;
    private String motif;
    private String statut; // PREVU, ANNULE, TERMINE
    
    @ManyToOne
    @JoinColumn(name = "patient_id")
    private Patient patient;
    
    private String medecinId; // UUID of the doctor from Auth service
}
