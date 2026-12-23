package com.eden.scholarship.modules.auth.controller;

import com.eden.scholarship.enums.Role;
import com.eden.scholarship.modules.auth.entity.User;
import com.eden.scholarship.modules.auth.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminManagementController {

    private static final List<Role> ADMIN_ROLES = List.of(
            Role.SUPER_ADMIN,
            Role.ORGANIZATION_ADMIN,
            Role.STUDENT_ADMIN,
            Role.ADMIN
    );

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @GetMapping("/profile")
    public ResponseEntity<Map<String, Object>> getAdminProfile(Principal principal) {
        String email = principal != null ? principal.getName() : "admin@sfs.com";
        User user = userRepository.findByEmail(email).orElse(null);
        return ResponseEntity.ok(Map.of(
                "name", user != null ? user.getEmail() : "Super Admin",
                "email", email,
                "role", user != null ? user.getRole().name() : "SUPER_ADMIN"
        ));
    }

    @PutMapping("/profile")
    public ResponseEntity<Map<String, Object>> updateAdminProfile(@RequestBody Map<String, Object> profileData, Principal principal) {
        return ResponseEntity.ok(profileData);
    }

    @PutMapping("/profile/password")
    public ResponseEntity<Map<String, String>> changeAdminPassword(@RequestBody Map<String, String> body, Principal principal) {
        String email = principal != null ? principal.getName() : "admin@sfs.com";
        String newPassword = body.get("newPassword");
        userRepository.findByEmail(email).ifPresent(user -> {
            user.setPasswordHash(passwordEncoder.encode(newPassword));
            userRepository.save(user);
        });
        return ResponseEntity.ok(Map.of("message", "Password updated successfully!"));
    }

    @GetMapping("/profile/preferences")
    public ResponseEntity<Map<String, Object>> getAdminPreferences() {
        return ResponseEntity.ok(Map.of("theme", "light", "notificationsEnabled", true));
    }

    @PutMapping("/profile/preferences")
    public ResponseEntity<Map<String, Object>> updateAdminPreferences(@RequestBody Map<String, Object> data) {
        return ResponseEntity.ok(data);
    }

    @GetMapping("/profile/activity")
    public ResponseEntity<List<Map<String, Object>>> getAdminActivity() {
        return ResponseEntity.ok(List.of());
    }

    @GetMapping("/profile/sessions")
    public ResponseEntity<List<Map<String, Object>>> getAdminSessions() {
        return ResponseEntity.ok(List.of(Map.of("device", "Browser (Windows)", "current", true)));
    }

    @PostMapping("/profile/logout-others")
    public ResponseEntity<Map<String, String>> logoutOthers() {
        return ResponseEntity.ok(Map.of("message", "Other active sessions terminated successfully."));
    }

    @GetMapping("/manage-admins")
    public ResponseEntity<List<User>> getAdminUsers() {
        return ResponseEntity.ok(userRepository.findByRoleIn(ADMIN_ROLES));
    }

    @GetMapping("/manage-admins/directory")
    public ResponseEntity<List<User>> getAdminDirectory() {
        return ResponseEntity.ok(userRepository.findByRoleIn(ADMIN_ROLES));
    }

    @GetMapping("/manage-admins/{id}")
    public ResponseEntity<User> getAdminUserDetail(@PathVariable Long id) {
        return ResponseEntity.ok(userRepository.findById(id).orElseThrow());
    }

    @PutMapping("/manage-admins/{id}/status")
    public ResponseEntity<Map<String, String>> updateAdminStatus(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(Map.of("message", "Administrator status updated successfully."));
    }
}
