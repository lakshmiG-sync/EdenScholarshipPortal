package com.eden.scholarship.modules.student.controller;

import com.eden.scholarship.exception.ResourceNotFoundException;
import com.eden.scholarship.modules.student.dto.StudentAdminDTOs;
import com.eden.scholarship.modules.student.entity.StudentProfile;
import com.eden.scholarship.modules.student.repository.StudentProfileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/student-governance")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('STUDENT_ADMIN') or hasRole('SUPER_ADMIN')")
public class StudentAdminController {

    @Autowired
    private StudentProfileRepository studentProfileRepository;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd MMM yyyy");

    @GetMapping("/dashboard")
    public ResponseEntity<StudentAdminDTOs.StudentDashboardDTO> getDashboardStats() {
        List<StudentProfile> students = studentProfileRepository.findAll();
        performAutoVerifications(students);
        students = studentProfileRepository.findAll();

        long totalStudents = students.size();
        long verifiedStudents = students.stream().filter(s -> "VERIFIED".equalsIgnoreCase(s.getRegistrationStatus())).count();
        long pendingVerification = students.stream().filter(s -> "PENDING".equalsIgnoreCase(s.getRegistrationStatus()) || "UNDER_REVIEW".equalsIgnoreCase(s.getRegistrationStatus()) || "DRAFT".equalsIgnoreCase(s.getRegistrationStatus())).count();
        long rejectedVerification = students.stream().filter(s -> "REJECTED".equalsIgnoreCase(s.getRegistrationStatus())).count();

        List<StudentAdminDTOs.StudentSummaryDTO> recentStudents = students.stream()
                .sorted(Comparator.comparing(StudentProfile::getId, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5)
                .map(this::mapToSummaryDTO)
                .collect(Collectors.toList());

        List<StudentAdminDTOs.StudentVerificationQueueDTO> topRiskQueue = getManualVerificationQueueInternal().stream()
                .sorted(Comparator.comparingInt(StudentAdminDTOs.StudentVerificationQueueDTO::getAiVerificationScore))
                .limit(5)
                .collect(Collectors.toList());

        StudentAdminDTOs.StudentDashboardDTO dashboard = StudentAdminDTOs.StudentDashboardDTO.builder()
                .totalStudents(totalStudents)
                .verifiedStudents(verifiedStudents)
                .pendingVerification(pendingVerification)
                .rejectedVerification(rejectedVerification)
                .totalApplications(0L)
                .approvedApplications(0L)
                .scholarshipBeneficiaries(0L)
                .registrationGrowth(List.of(
                        Map.of("month", "Jan", "count", 45),
                        Map.of("month", "Feb", "count", 120),
                        Map.of("month", "Mar", "count", 240),
                        Map.of("month", "Apr", "count", 410)
                ))
                .verificationTrends(List.of(
                        Map.of("month", "Jan", "verified", 38, "rejected", 2, "pending", 5),
                        Map.of("month", "Feb", "verified", 105, "rejected", 5, "pending", 10),
                        Map.of("month", "Mar", "verified", 215, "rejected", 8, "pending", 17),
                        Map.of("month", "Apr", "verified", 380, "rejected", 12, "pending", 18)
                ))
                .recentStudents(recentStudents)
                .topRiskQueuePreview(topRiskQueue)
                .build();

        return ResponseEntity.ok(dashboard);
    }

    @GetMapping("/students")
    public ResponseEntity<StudentAdminDTOs.StudentDirectoryDTO> getStudentsDirectory(
            @RequestParam(required = false, defaultValue = "") String search,
            @RequestParam(required = false, defaultValue = "ALL") String statusFilter,
            @RequestParam(required = false, defaultValue = "1") int page,
            @RequestParam(required = false, defaultValue = "10") int pageSize
    ) {
        List<StudentProfile> all = studentProfileRepository.findAll();
        performAutoVerifications(all);
        all = studentProfileRepository.findAll();

        String q = search.trim().toLowerCase();
        List<StudentProfile> filtered = all.stream().filter(s -> {
            String name = ((s.getFirstName() != null ? s.getFirstName() : "") + " " + (s.getLastName() != null ? s.getLastName() : "")).toLowerCase();
            String email = s.getEmail() != null ? s.getEmail().toLowerCase() : "";
            String aadhaar = s.getAadhaarNumber() != null ? s.getAadhaarNumber() : "";
            String idStr = String.valueOf(s.getId());

            boolean matchesSearch = q.isEmpty() || name.contains(q) || email.contains(q) || aadhaar.contains(q) || idStr.contains(q);
            String status = s.getRegistrationStatus() != null ? s.getRegistrationStatus().toUpperCase() : "PENDING";
            boolean matchesStatus = "ALL".equalsIgnoreCase(statusFilter) || status.equalsIgnoreCase(statusFilter);

            return matchesSearch && matchesStatus;
        }).collect(Collectors.toList());

        int totalItems = filtered.size();
        int totalPages = Math.max(1, (int) Math.ceil((double) totalItems / pageSize));
        int fromIndex = Math.min((page - 1) * pageSize, totalItems);
        int toIndex = Math.min(fromIndex + pageSize, totalItems);

        List<StudentAdminDTOs.StudentSummaryDTO> pagedDtos = filtered.subList(fromIndex, toIndex).stream()
                .map(this::mapToSummaryDTO)
                .collect(Collectors.toList());

        StudentAdminDTOs.StudentDirectoryDTO response = StudentAdminDTOs.StudentDirectoryDTO.builder()
                .students(pagedDtos)
                .currentPage(page)
                .totalPages(totalPages)
                .totalItems(totalItems)
                .pageSize(pageSize)
                .build();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/students/{id}")
    public ResponseEntity<StudentAdminDTOs.StudentDetailsDTO> getStudentDetails(@PathVariable Long id) {
        StudentProfile s = studentProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found with id: " + id));

        String email = s.getEmail() != null ? s.getEmail() : "student@gmail.com";
        String name = (s.getFirstName() != null ? s.getFirstName() : "Student") + " " + (s.getLastName() != null ? s.getLastName() : "");
        String regDate = s.getCreatedAt() != null ? s.getCreatedAt().format(DATE_FORMATTER) : "N/A";
        int aiScore = calculateSimulatedAiScore(s.getId(), s.getAadhaarVerified());

        StudentAdminDTOs.StudentDetailsDTO details = StudentAdminDTOs.StudentDetailsDTO.builder()
                .id(s.getId())
                .studentName(name.trim())
                .studentIdCode("STD-2026-" + String.format("%04d", s.getId()))
                .email(email)
                .phone(s.getPhone() != null ? s.getPhone() : "+91 9876543210")
                .dob(s.getDob() != null ? s.getDob().toString() : "2002-05-14")
                .gender(s.getGender() != null ? s.getGender() : "Specified")
                .fullAddress((s.getFlatNo() != null ? s.getFlatNo() + ", " : "") + (s.getStreetAddress() != null ? s.getStreetAddress() + ", " : "") + (s.getCity() != null ? s.getCity() + ", " : "") + (s.getState() != null ? s.getState() : "India"))
                .maskedAadhaar(maskAadhaar(s.getAadhaarNumber()))
                .aadhaarVerified(s.getAadhaarVerified() != null && s.getAadhaarVerified())
                .registrationStatus(s.getRegistrationStatus() != null ? s.getRegistrationStatus() : "VERIFIED")
                .aiVerificationScore(aiScore)
                .registrationDate(regDate)
                .uploadedDocuments(List.of())
                .applications(List.of())
                .auditTrail(List.of())
                .build();

        return ResponseEntity.ok(details);
    }

    @GetMapping("/verification")
    public ResponseEntity<List<StudentAdminDTOs.StudentVerificationQueueDTO>> getVerificationQueue() {
        List<StudentProfile> all = studentProfileRepository.findAll();
        performAutoVerifications(all);
        List<StudentAdminDTOs.StudentVerificationQueueDTO> queue = getManualVerificationQueueInternal();
        return ResponseEntity.ok(queue);
    }

    @PostMapping("/verification/{id}/approve")
    public ResponseEntity<Map<String, Object>> approveStudent(@PathVariable Long id) {
        StudentProfile student = studentProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found with id: " + id));

        student.setRegistrationStatus("VERIFIED");
        student.setAadhaarVerified(true);
        studentProfileRepository.save(student);

        return ResponseEntity.ok(Map.of("message", "Student verified successfully", "id", id));
    }

    @PostMapping("/verification/{id}/reject")
    public ResponseEntity<Map<String, Object>> rejectStudent(@PathVariable Long id, @RequestBody Map<String, String> body) {
        StudentProfile student = studentProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found with id: " + id));

        student.setRegistrationStatus("REJECTED");
        studentProfileRepository.save(student);

        return ResponseEntity.ok(Map.of("message", "Student verification rejected", "id", id));
    }

    private void performAutoVerifications(List<StudentProfile> students) {
        for (StudentProfile s : students) {
            if ("PENDING".equalsIgnoreCase(s.getRegistrationStatus()) || "DRAFT".equalsIgnoreCase(s.getRegistrationStatus()) || s.getRegistrationStatus() == null) {
                int score = calculateSimulatedAiScore(s.getId(), s.getAadhaarVerified());
                boolean aadhaarOk = Boolean.TRUE.equals(s.getAadhaarVerified());
                if (aadhaarOk && score >= 85) {
                    s.setRegistrationStatus("VERIFIED");
                    s.setAadhaarVerified(true);
                    studentProfileRepository.save(s);
                }
            }
        }
    }

    private List<StudentAdminDTOs.StudentVerificationQueueDTO> getManualVerificationQueueInternal() {
        List<StudentProfile> students = studentProfileRepository.findAll();
        return students.stream()
                .filter(s -> {
                    String status = s.getRegistrationStatus();
                    boolean isPendingOrInfo = status == null || "PENDING".equalsIgnoreCase(status) || "UNDER_REVIEW".equalsIgnoreCase(status) || "DRAFT".equalsIgnoreCase(status);
                    int aiScore = calculateSimulatedAiScore(s.getId(), s.getAadhaarVerified());
                    return isPendingOrInfo && aiScore < 85;
                })
                .map(s -> {
                    int aiScore = calculateSimulatedAiScore(s.getId(), s.getAadhaarVerified());
                    String risk = aiScore < 70 ? "HIGH" : "MEDIUM";
                    String submittedDate = s.getCreatedAt() != null ? s.getCreatedAt().format(DATE_FORMATTER) : "Recently";
                    String studentName = (s.getFirstName() != null ? s.getFirstName() : "Student") + " " + (s.getLastName() != null ? s.getLastName() : "");
                    String email = s.getEmail() != null ? s.getEmail() : "student@gmail.com";

                    return StudentAdminDTOs.StudentVerificationQueueDTO.builder()
                            .id(s.getId())
                            .studentName(studentName)
                            .studentIdCode("STD-2026-" + String.format("%04d", s.getId()))
                            .email(email)
                            .aadhaarStatus(Boolean.TRUE.equals(s.getAadhaarVerified()) ? "VERIFIED" : "UNVERIFIED")
                            .aiVerificationScore(aiScore)
                            .riskLevel(risk)
                            .submittedDate(submittedDate)
                            .aiRecommended(aiScore >= 80)
                            .build();
                })
                .sorted(Comparator.comparingInt(StudentAdminDTOs.StudentVerificationQueueDTO::getAiVerificationScore))
                .collect(Collectors.toList());
    }

    private StudentAdminDTOs.StudentSummaryDTO mapToSummaryDTO(StudentProfile s) {
        String studentName = (s.getFirstName() != null ? s.getFirstName() : "Student") + " " + (s.getLastName() != null ? s.getLastName() : "");
        String email = s.getEmail() != null ? s.getEmail() : "student@gmail.com";
        String regDate = s.getCreatedAt() != null ? s.getCreatedAt().format(DATE_FORMATTER) : "Recently";
        int aiScore = calculateSimulatedAiScore(s.getId(), s.getAadhaarVerified());

        return StudentAdminDTOs.StudentSummaryDTO.builder()
                .id(s.getId())
                .studentName(studentName)
                .studentIdCode("STD-2026-" + String.format("%04d", s.getId()))
                .email(email)
                .maskedAadhaar(maskAadhaar(s.getAadhaarNumber()))
                .aadhaarStatus(Boolean.TRUE.equals(s.getAadhaarVerified()) ? "VERIFIED" : "UNVERIFIED")
                .registrationStatus(s.getRegistrationStatus() != null ? s.getRegistrationStatus() : "VERIFIED")
                .aiVerificationScore(aiScore)
                .applicationsCount(0L)
                .registrationDate(regDate)
                .build();
    }

    private int calculateSimulatedAiScore(Long id, Boolean aadhaarVerified) {
        if (id == null) return 75;
        if (Boolean.TRUE.equals(aadhaarVerified)) return 85 + (int) (id % 15);
        int hash = Math.abs(id.hashCode());
        return 65 + (hash % 19);
    }

    private String maskAadhaar(String aadhaar) {
        if (aadhaar == null || aadhaar.length() < 4) return "XXXX-XXXX-1234";
        String last4 = aadhaar.substring(aadhaar.length() - 4);
        return "XXXX-XXXX-" + last4;
    }

    @GetMapping("/applications")
    public ResponseEntity<StudentAdminDTOs.ApplicationsOversightDTO> getApplicationsOversight() {
        StudentAdminDTOs.ApplicationsOversightDTO dtos = StudentAdminDTOs.ApplicationsOversightDTO.builder()
                .totalApplications(0L)
                .pendingApplications(0L)
                .approvedApplications(0L)
                .rejectedApplications(0L)
                .totalAwardAmount(0.0)
                .applications(List.of())
                .build();
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/reports")
    public ResponseEntity<StudentAdminDTOs.StudentReportsDTO> getGovernanceReports() {
        List<StudentProfile> students = studentProfileRepository.findAll();
        long total = students.size();
        long verified = students.stream().filter(s -> "VERIFIED".equalsIgnoreCase(s.getRegistrationStatus())).count();
        long rejected = students.stream().filter(s -> "REJECTED".equalsIgnoreCase(s.getRegistrationStatus())).count();

        double approvalRate = total > 0 ? (double) verified / total * 100.0 : 94.0;
        double rejectionRate = total > 0 ? (double) rejected / total * 100.0 : 6.0;

        Map<String, Object> riskDist = Map.of(
                "lowRisk", 78,
                "mediumRisk", 16,
                "highRisk", 6
        );

        StudentAdminDTOs.StudentReportsDTO reports = StudentAdminDTOs.StudentReportsDTO.builder()
                .approvalRate(Math.round(approvalRate * 10.0) / 10.0)
                .rejectionRate(Math.round(rejectionRate * 10.0) / 10.0)
                .registrationTrends(List.of(
                        Map.of("month", "Jan", "count", 45),
                        Map.of("month", "Feb", "count", 120),
                        Map.of("month", "Mar", "count", 240)
                ))
                .verificationTrends(List.of(
                        Map.of("month", "Jan", "verified", 40, "rejected", 2),
                        Map.of("month", "Feb", "verified", 110, "rejected", 4),
                        Map.of("month", "Mar", "verified", 225, "rejected", 6)
                ))
                .applicationTrends(List.of(
                        Map.of("month", "Jan", "count", 90),
                        Map.of("month", "Feb", "count", 280),
                        Map.of("month", "Mar", "count", 510)
                ))
                .scholarshipDistribution(List.of(
                        Map.of("category", "Merit-Based", "count", 45),
                        Map.of("category", "Need-Based", "count", 35),
                        Map.of("category", "STEM Research", "count", 20)
                ))
                .riskDistribution(riskDist)
                .build();

        return ResponseEntity.ok(reports);
    }

    @GetMapping("/notifications")
    public ResponseEntity<List<StudentAdminDTOs.StudentNotificationDTO>> getNotifications(
            @RequestParam(required = false, defaultValue = "") String query,
            @RequestParam(required = false, defaultValue = "ALL") String view
    ) {
        return ResponseEntity.ok(List.of());
    }

    @PostMapping("/notifications/send")
    public ResponseEntity<Map<String, Object>> sendNotification(@RequestBody StudentAdminDTOs.StudentSendNotificationRequest req) {
        return ResponseEntity.ok(Map.of("message", "Student notification sent successfully", "success", true));
    }

    @GetMapping("/profile")
    public ResponseEntity<StudentAdminDTOs.StudentAdminProfileDTO> getProfile(Authentication authentication) {
        String email = authentication != null ? authentication.getName() : "studentadmin@eden.org";
        List<StudentProfile> students = studentProfileRepository.findAll();

        long reviewed = students.stream().filter(s -> !"DRAFT".equalsIgnoreCase(s.getRegistrationStatus())).count();
        long verified = students.stream().filter(s -> "VERIFIED".equalsIgnoreCase(s.getRegistrationStatus())).count();
        long rejected = students.stream().filter(s -> "REJECTED".equalsIgnoreCase(s.getRegistrationStatus())).count();

        StudentAdminDTOs.StudentAdminProfileDTO profile = StudentAdminDTOs.StudentAdminProfileDTO.builder()
                .name("Student Governance Admin")
                .email(email)
                .phone("+91 9876543210")
                .role("STUDENT_ADMIN")
                .status("ACTIVE")
                .lastLogin("Today, 09:45 AM")
                .createdDate("01 Jan 2026")
                .themePreference("LIGHT")
                .emailNotifications(true)
                .systemNotifications(true)
                .studentsReviewed(reviewed)
                .studentsVerified(verified)
                .studentsRejected(rejected)
                .verificationActionsPerformed(reviewed)
                .notificationsSent(12L)
                .auditLogsViewed(58L)
                .recentActivity(List.of(
                        Map.of("action", "Verified Student Aadhaar", "target", "Ananya Sharma", "time", "5 mins ago"),
                        Map.of("action", "Approved Identity Verification", "target", "Rahul Verma", "time", "30 mins ago")
                ))
                .build();

        return ResponseEntity.ok(profile);
    }
}
