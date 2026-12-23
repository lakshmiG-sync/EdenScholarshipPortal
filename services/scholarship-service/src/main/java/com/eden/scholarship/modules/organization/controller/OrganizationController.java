package com.eden.scholarship.modules.organization.controller;

import com.eden.scholarship.enums.OrganizationMemberRole;
import com.eden.scholarship.modules.organization.dto.*;
import com.eden.scholarship.modules.organization.service.OrganizationMemberService;
import com.eden.scholarship.modules.organization.service.OrganizationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

/**
 * Organization self-service API for the Owner portal.
 * All data is scoped to the caller's organization via membership resolution.
 */
@RestController
@RequestMapping("/api/organizations")
@CrossOrigin(origins = "*")
public class OrganizationController {

    @Autowired
    private OrganizationService organizationService;

    @Autowired
    private OrganizationMemberService organizationMemberService;

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('ORGANIZATION_OWNER','VERIFIER','TRANSACTION_MANAGER')")
    public ResponseEntity<OrganizationDetailDTO> getMyOrganization(Principal principal) {
        return ResponseEntity.ok(organizationService.getOrganizationDetailByEmail(principal.getName()));
    }

    @GetMapping("/members")
    @PreAuthorize("hasAnyRole('ORGANIZATION_OWNER','VERIFIER','TRANSACTION_MANAGER')")
    public ResponseEntity<List<OrganizationMemberDTO>> getMembers(Principal principal) {
        return ResponseEntity.ok(organizationMemberService.getMembers(principal.getName()));
    }

    @PostMapping("/members/invite")
    @PreAuthorize("hasRole('ORGANIZATION_OWNER')")
    public ResponseEntity<OrganizationInvitationDTO> inviteMember(@RequestBody InviteMemberRequestDTO dto, Principal principal) {
        return ResponseEntity.ok(organizationMemberService.inviteMember(principal.getName(), dto));
    }

    @GetMapping("/members/counts")
    @PreAuthorize("hasAnyRole('ORGANIZATION_OWNER','VERIFIER','TRANSACTION_MANAGER')")
    public ResponseEntity<OrganizationTeamCountsDTO> getMemberCounts(Principal principal) {
        return ResponseEntity.ok(organizationMemberService.getMemberCounts(principal.getName()));
    }

    @GetMapping("/invitations/verify/{token}")
    public ResponseEntity<OrganizationInvitationDTO> verifyInvitationToken(@PathVariable String token) {
        return ResponseEntity.ok(organizationMemberService.verifyInvitationToken(token));
    }

    @PostMapping("/invitations/accept/{token}")
    public ResponseEntity<Map<String, Object>> acceptInvitation(@PathVariable String token, @RequestBody Map<String, String> body) {
        String password = body.get("password");
        return ResponseEntity.ok(organizationMemberService.acceptInvitation(token, password));
    }
}
