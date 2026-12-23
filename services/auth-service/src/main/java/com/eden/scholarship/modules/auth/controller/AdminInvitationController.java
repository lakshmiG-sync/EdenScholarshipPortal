package com.eden.scholarship.modules.auth.controller;

import com.eden.scholarship.modules.auth.dto.*;
import com.eden.scholarship.modules.auth.entity.AdminInvitation;
import com.eden.scholarship.modules.auth.entity.User;
import com.eden.scholarship.modules.auth.service.AdminInvitationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/invitations")
@CrossOrigin(origins = "*")
public class AdminInvitationController {

    @Autowired
    private AdminInvitationService invitationService;

    @GetMapping
    public ResponseEntity<List<AdminInvitation>> getAllInvitations() {
        return ResponseEntity.ok(invitationService.getAllInvitations());
    }

    @PostMapping
    public ResponseEntity<AdminInvitation> sendInvitation(@RequestBody CreateInvitationRequest request) {
        return ResponseEntity.ok(invitationService.sendInvitation(request));
    }

    @GetMapping("/summary")
    public ResponseEntity<InvitationSummaryDTO> getSummary() {
        return ResponseEntity.ok(invitationService.getInvitationSummary());
    }

    @GetMapping("/validate/{token}")
    public ResponseEntity<AdminInvitation> validateToken(@PathVariable String token) {
        return ResponseEntity.ok(invitationService.validateToken(token));
    }

    @PostMapping("/accept/{token}")
    public ResponseEntity<Map<String, String>> acceptInvitation(@PathVariable String token, @RequestBody Map<String, String> body) {
        String password = body.get("password");
        User user = invitationService.acceptInvitation(token, password);
        return ResponseEntity.ok(Map.of(
                "message", "Invitation accepted successfully!",
                "email", user.getEmail(),
                "role", user.getRole() != null ? user.getRole().name() : "SUPER_ADMIN"
        ));
    }

    @PostMapping("/{id}/resend")
    public ResponseEntity<AdminInvitation> resendInvitation(@PathVariable Long id) {
        return ResponseEntity.ok(invitationService.resendInvitation(id));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<Map<String, String>> cancelInvitation(@PathVariable Long id) {
        invitationService.cancelInvitation(id);
        return ResponseEntity.ok(Map.of("message", "Invitation cancelled successfully."));
    }

    @GetMapping("/detail/{id}")
    public ResponseEntity<AdminInvitation> getInvitationDetail(@PathVariable Long id) {
        return ResponseEntity.ok(invitationService.getInvitationById(id));
    }

    @GetMapping("/{id}/link")
    public ResponseEntity<Map<String, String>> getInvitationLink(@PathVariable Long id) {
        AdminInvitation inv = invitationService.getInvitationById(id);
        String link = "http://localhost:5173/admin/accept-invitation?token=" + inv.getToken();
        return ResponseEntity.ok(Map.of("link", link));
    }
}
