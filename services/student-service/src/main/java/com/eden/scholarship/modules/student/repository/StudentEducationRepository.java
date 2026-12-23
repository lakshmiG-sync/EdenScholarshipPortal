package com.eden.scholarship.modules.student.repository;

import com.eden.scholarship.modules.student.entity.StudentEducation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface StudentEducationRepository extends JpaRepository<StudentEducation, Long> {

    List<StudentEducation> findByStudentId(Long studentId);
}
