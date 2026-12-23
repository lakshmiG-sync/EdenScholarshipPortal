package com.eden.scholarship.modules.application.repository;

import com.eden.scholarship.modules.application.entity.ScholarshipApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ScholarshipApplicationRepository extends JpaRepository<ScholarshipApplication, Long> {

    List<ScholarshipApplication> findByStudentId(Long studentId);

    List<ScholarshipApplication> findByStudentIdOrderByIdDesc(Long studentId);

    long countByStudentId(Long studentId);

    long countByStudentIdAndStatus(Long studentId, String status);

    List<ScholarshipApplication> findByScholarshipId(Long scholarshipId);

    List<ScholarshipApplication> findByOrganizationId(Long organizationId);

    List<ScholarshipApplication> findByOrganizationIdOrderByIdDesc(Long organizationId);

    List<ScholarshipApplication> findByOrganizationIdAndStatusInOrderByIdDesc(Long organizationId, List<String> statuses);

    List<ScholarshipApplication> findByStatusIn(List<String> statuses);

    Optional<ScholarshipApplication> findByStudentIdAndScholarshipId(Long studentId, Long scholarshipId);

    boolean existsByStudentIdAndScholarshipId(Long studentId, Long scholarshipId);

    long countByScholarshipId(Long scholarshipId);

    long countByStatus(String status);

    long countByOrganizationId(Long organizationId);

    long countByOrganizationIdAndStatus(Long organizationId, String status);

    long countByOrganizationIdAndStatusIn(Long organizationId, List<String> statuses);

    @Query("SELECT a.scholarshipId, COUNT(a) FROM ScholarshipApplication a GROUP BY a.scholarshipId")
    List<Object[]> countGroupedByScholarshipIdRaw();

    @Query("SELECT FUNCTION('DATE_FORMAT', a.appliedAt, '%Y-%m'), COUNT(a) FROM ScholarshipApplication a GROUP BY FUNCTION('DATE_FORMAT', a.appliedAt, '%Y-%m') ORDER BY FUNCTION('DATE_FORMAT', a.appliedAt, '%Y-%m')")
    List<Object[]> countGroupedByMonthRaw();

    @Query("SELECT FUNCTION('DATE_FORMAT', a.appliedAt, '%Y-%m'), COUNT(a) FROM ScholarshipApplication a WHERE a.organizationId = :organizationId GROUP BY FUNCTION('DATE_FORMAT', a.appliedAt, '%Y-%m') ORDER BY FUNCTION('DATE_FORMAT', a.appliedAt, '%Y-%m')")
    List<Object[]> countGroupedByMonthRawForOrganization(@Param("organizationId") Long organizationId);
}
