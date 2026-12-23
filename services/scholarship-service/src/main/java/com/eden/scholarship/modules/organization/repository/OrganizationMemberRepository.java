package com.eden.scholarship.modules.organization.repository;

import com.eden.scholarship.enums.OrganizationMemberRole;
import com.eden.scholarship.modules.organization.entity.OrganizationMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrganizationMemberRepository extends JpaRepository<OrganizationMember, Long> {

    Optional<OrganizationMember> findByUserId(Long userId);

    Optional<OrganizationMember> findByEmail(String email);

    Optional<OrganizationMember> findByEmailIgnoreCase(String email);

    Optional<OrganizationMember> findByUserIdAndStatus(Long userId, String status);

    Optional<OrganizationMember> findByOrganizationIdAndUserId(Long organizationId, Long userId);

    List<OrganizationMember> findByOrganizationId(Long organizationId);

    List<OrganizationMember> findByOrganizationIdAndStatus(Long organizationId, String status);

    long countByOrganizationIdAndRoleAndStatus(Long organizationId, OrganizationMemberRole role, String status);

    boolean existsByOrganizationIdAndUserId(Long organizationId, Long userId);

    long countByOrganizationId(Long organizationId);
}
