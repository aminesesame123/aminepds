package com.medinsight.patient.controller;

import com.medinsight.patient.entity.Patient;
import com.medinsight.patient.entity.RendezVous;
import com.medinsight.patient.repository.PatientRepository;
import com.medinsight.patient.repository.RendezVousRepository;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/appointments")
@Tag(name = "Appointments", description = "Gestion des rendez-vous")
@SecurityRequirement(name = "bearer-jwt")
public class AppointmentController {

    @Autowired
    private RendezVousRepository rendezVousRepository;

    @Autowired
    private PatientRepository patientRepository;

    @GetMapping
    public List<RendezVous> getAllAppointments() {
        return rendezVousRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<RendezVous> createAppointment(@RequestBody Map<String, Object> payload) {
        String patientUserId = (String) payload.get("patientUserId");
        String medecinId = (String) payload.get("medecinId");
        String dateStr = (String) payload.get("date");
        String motif = (String) payload.get("motif");

        System.out.println("Booking for patientUserId: " + patientUserId);
        Patient patient = patientRepository.findByUserId(patientUserId)
                .orElseGet(() -> {
                    System.out.println("Auto-creating missing patient profile for: " + patientUserId);
                    return patientRepository.save(Patient.builder()
                            .userId(patientUserId)
                            .nom("Patient")
                            .prenom("Inconnu")
                            .email("sync@medinsight.com")
                            .build());
                });

        RendezVous rdv = RendezVous.builder()
                .date(LocalDateTime.parse(dateStr))
                .motif(motif)
                .statut("PREVU")
                .patient(patient)
                .medecinId(medecinId)
                .build();

        return ResponseEntity.ok(rendezVousRepository.save(rdv));
    }

    @GetMapping("/patient/{patientId}")
    public List<RendezVous> getByPatient(@PathVariable Long patientId) {
        return rendezVousRepository.findByPatientId(patientId);
    }

    @GetMapping("/patient/user/{userId}")
    public List<RendezVous> getByPatientUserId(@PathVariable String userId) {
        return rendezVousRepository.findByPatientUserId(userId);
    }

    @GetMapping("/doctor/{doctorId}")
    public List<RendezVous> getByDoctorId(@PathVariable String doctorId) {
        return rendezVousRepository.findByMedecinId(doctorId);
    }
}
