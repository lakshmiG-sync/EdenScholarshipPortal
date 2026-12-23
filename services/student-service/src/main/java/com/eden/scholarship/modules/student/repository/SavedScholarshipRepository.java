package com.eden.scholarship.modules.student.repository;

import com.eden.scholarship.modules.student.entity.SavedScholarship;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SavedScholarshipRepository extends JpaRepository<SavedScholarship, Long> {
    List<SavedScholarship> findByStudentId(Long studentId);
    Optional<SavedScholarship> findByStudentIdAndScholarshipId(Long studentId, Long scholarshipId);
    boolean existsByStudentIdAndScholarshipId(Long studentId, Long scholarshipId);
    void deleteByStudentIdAndScholarshipId(Long studentId, Long scholarshipId);
}
