package com.eden.scholarship.modules.student.repository;

import com.eden.scholarship.modules.student.entity.StudentFinancialDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface StudentFinancialDetailsRepository extends JpaRepository<StudentFinancialDetails, Long> {

    Optional<StudentFinancialDetails> findByStudentId(Long studentId);
}
