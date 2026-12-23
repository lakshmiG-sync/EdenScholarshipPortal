package com.eden.scholarship.modules.student.repository;

import com.eden.scholarship.modules.student.entity.StudentSelfie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentSelfieRepository extends JpaRepository<StudentSelfie, Long> {

    List<StudentSelfie> findByStudentId(Long studentId);

    Optional<StudentSelfie> findTopByStudentIdOrderByIdDesc(Long studentId);
}
