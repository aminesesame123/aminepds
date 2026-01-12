package com.medinsight.auth.controller;

import com.medinsight.auth.entity.Utilisateur;
import com.medinsight.auth.entity.Patient;
import com.medinsight.auth.entity.Medecin;
import com.medinsight.auth.service.UserService;
import lombok.RequiredArgsConstructor;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import com.medinsight.auth.entity.Medecin;

@RestController
@RequestMapping("/")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Endpoints pour l'inscription et la gestion des utilisateurs")
public class AuthController {

    private final UserService userService;

    @PostMapping("/register/patient")
    public ResponseEntity<Patient> registerPatient(@RequestBody Patient patient) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.registerPatient(patient));
    }

    @PostMapping("/register/medecin")
    public ResponseEntity<Medecin> registerMedecin(@RequestBody Medecin medecin) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.registerMedecin(medecin));
    }

    @PostMapping("/login")
    public ResponseEntity<com.medinsight.auth.dto.LoginResponse> login(@RequestBody com.medinsight.auth.dto.LoginRequest loginRequest) {
        return ResponseEntity.ok(userService.login(loginRequest));
    }

    @GetMapping("/doctors")
    public ResponseEntity<List<Medecin>> getAllMedecins() {
        return ResponseEntity.ok(userService.getAllMedecins());
    }
}
