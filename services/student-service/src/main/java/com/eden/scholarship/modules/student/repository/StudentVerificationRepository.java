package com.eden.scholarship.modules.student.repository;

import com.eden.scholarship.modules.student.entity.StudentVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface StudentVerificationRepository extends JpaRepository<StudentVerification, Long> {

    List<StudentVerification> findByStudentId(Long studentId);
}
