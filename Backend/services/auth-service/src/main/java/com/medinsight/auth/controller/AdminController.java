package com.medinsight.auth.controller;

import com.medinsight.auth.entity.Administrateur;
import com.medinsight.auth.entity.SecretaireGeneral;
import com.medinsight.auth.entity.Utilisateur;
import com.medinsight.auth.service.UserService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@Tag(name = "Admin Management", description = "Endpoints pour l'administration des utilisateurs")
public class AdminController {

    private final UserService userService;

    @GetMapping("/users")
    public ResponseEntity<List<Utilisateur>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @PostMapping("/register/admin")
    public ResponseEntity<Administrateur> createAdmin(@RequestBody Administrateur admin) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.createAdmin(admin));
    }

    @PostMapping("/register/secretary")
    public ResponseEntity<SecretaireGeneral> createSecretary(@RequestBody SecretaireGeneral secretary) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.createSecretary(secretary));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable String id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
}
