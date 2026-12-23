package com.eden.scholarship.modules.student.repository;

import com.eden.scholarship.modules.student.entity.StudentProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long> {

    Optional<StudentProfile> findByUserId(Long userId);

    Optional<StudentProfile> findByEmail(String email);

    long countByRegistrationStatus(String registrationStatus);

    List<StudentProfile> findTop10ByOrderByIdDesc();

    boolean existsByPhone(String phone);

    boolean existsByPhoneAndIdNot(String phone, Long id);

    boolean existsByAadhaarNumber(String aadhaarNumber);

    boolean existsByAadhaarNumberAndIdNot(String aadhaarNumber, Long id);
}
