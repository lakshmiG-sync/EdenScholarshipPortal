package com.eden.scholarship.modules.organization.repository;

import com.eden.scholarship.modules.organization.entity.Organization;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface OrganizationRepository extends JpaRepository<Organization, Long> {

    Optional<Organization> findByUserId(Long userId);

    Optional<Organization> findByEmail(String email);

    boolean existsByPhone(String phone);

    boolean existsByRegistrationNumber(String registrationNumber);

    long countByCreatedAtAfter(LocalDateTime createdAt);

    long countByVerificationStatusIgnoreCase(String verificationStatus);

    java.util.List<Organization> findByVerificationStatusIgnoreCase(String verificationStatus);

    java.util.List<Organization> findAllByOrderByCreatedAtDesc();
}
