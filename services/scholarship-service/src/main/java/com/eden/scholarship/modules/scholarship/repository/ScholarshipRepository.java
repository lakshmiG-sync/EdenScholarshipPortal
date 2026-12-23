package com.eden.scholarship.modules.scholarship.repository;

import com.eden.scholarship.enums.ScholarshipStatus;
import com.eden.scholarship.modules.scholarship.entity.Scholarship;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ScholarshipRepository extends JpaRepository<Scholarship, Long> {

    List<Scholarship> findByOrganizationId(Long organizationId);

    List<Scholarship> findByOrganizationIdAndStatus(Long organizationId, ScholarshipStatus status);

    List<Scholarship> findByStatus(ScholarshipStatus status);

    List<Scholarship> findByStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            ScholarshipStatus status, LocalDate startDate, LocalDate endDate
    );

    List<Scholarship> findByCreatedAtAfter(java.time.LocalDateTime createdAt);

    long countByOrganizationId(Long organizationId);

    long countByOrganizationIdAndStatus(Long organizationId, ScholarshipStatus status);

    long countByStatus(ScholarshipStatus status);

    long countByCreatedAtAfter(java.time.LocalDateTime createdAt);
}
