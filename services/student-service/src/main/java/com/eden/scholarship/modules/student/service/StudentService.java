package com.eden.scholarship.modules.student.service;

import com.eden.scholarship.exception.DuplicateResourceException;
import com.eden.scholarship.exception.ResourceNotFoundException;
import com.eden.scholarship.modules.student.dto.*;
import com.eden.scholarship.modules.student.entity.*;
import com.eden.scholarship.modules.student.repository.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
public class StudentService {

    @Autowired
    private StudentProfileRepository studentProfileRepository;

    @Autowired
    private StudentEducationRepository studentEducationRepository;

    @Autowired
    private StudentGuardianRepository studentGuardianRepository;

    @Autowired
    private StudentFinancialDetailsRepository studentFinancialDetailsRepository;

    @Autowired
    private SavedScholarshipRepository savedScholarshipRepository;

    @Autowired
    private StudentDocumentRepository studentDocumentRepository;

    @Autowired
    private StudentVerificationRepository studentVerificationRepository;

    @Autowired
    private StudentSelfieRepository studentSelfieRepository;

    @Transactional
    public StudentProfile getProfileEntityByEmail(String email) {
        return studentProfileRepository.findByEmail(email)
                .orElseGet(() -> {
                    log.info("Auto-initializing StudentProfile for email: {}", email);
                    StudentProfile newProfile = StudentProfile.builder()
                            .userId(Math.abs((long) email.hashCode() * 100000L + (System.currentTimeMillis() % 100000L)))
                            .email(email)
                            .firstName(email.contains("@") ? email.split("@")[0] : email)
                            .lastName("")
                            .registrationStatus("DRAFT")
                            .aadhaarVerified(false)
                            .build();
                    return studentProfileRepository.save(newProfile);
                });
    }

    public StudentProfileDTO getProfileByEmail(String email) {
        StudentProfile profile = getProfileEntityByEmail(email);
        return mapProfileToDTO(profile);
    }

    @Transactional
    public StudentProfileDTO updateProfile(String email, StudentProfileDTO dto) {
        StudentProfile profile = getProfileEntityByEmail(email);

        if (dto.getPhone() != null && !dto.getPhone().isBlank()) {
            String phoneClean = dto.getPhone().trim();
            if (studentProfileRepository.existsByPhoneAndIdNot(phoneClean, profile.getId())) {
                throw new DuplicateResourceException("This mobile number is already associated with another student.", "DUPLICATE_MOBILE");
            }
            profile.setPhone(phoneClean);
        }

        if (dto.getAadhaarNumber() != null && !dto.getAadhaarNumber().isBlank()) {
            String aadhaarClean = dto.getAadhaarNumber().trim();
            if (studentProfileRepository.existsByAadhaarNumberAndIdNot(aadhaarClean, profile.getId())) {
                throw new DuplicateResourceException("This Aadhaar number is already associated with another student.", "DUPLICATE_AADHAAR");
            }
            profile.setAadhaarNumber(aadhaarClean);
        }

        profile.setFirstName(dto.getFirstName());
        profile.setLastName(dto.getLastName());
        profile.setDob(dto.getDob());
        profile.setGender(dto.getGender());
        profile.setFlatNo(dto.getFlatNo());
        profile.setStreetAddress(dto.getStreetAddress());
        profile.setPinCode(dto.getPinCode());
        profile.setCity(dto.getCity());
        profile.setState(dto.getState());
        profile.setCountry(dto.getCountry());
        profile.setAlternatePhone(dto.getAlternatePhone());
        if (dto.getAadhaarVerified() != null) profile.setAadhaarVerified(dto.getAadhaarVerified());

        if ("DRAFT".equals(profile.getRegistrationStatus()) || profile.getRegistrationStatus() == null) {
            profile.setRegistrationStatus("DRAFT");
        }

        return mapProfileToDTO(studentProfileRepository.save(profile));
    }

    // Education Operations
    public List<StudentEducationDTO> getEducationList(String email) {
        StudentProfile profile = getProfileEntityByEmail(email);
        return studentEducationRepository.findByStudentId(profile.getId())
                .stream().map(this::mapEducationToDTO).collect(Collectors.toList());
    }

    @Transactional
    public StudentEducationDTO addEducation(String email, StudentEducationDTO dto) {
        StudentProfile profile = getProfileEntityByEmail(email);
        StudentEducation edu = StudentEducation.builder()
                .student(profile)
                .qualification(dto.getQualification())
                .institution(dto.getInstitution() != null ? dto.getInstitution() : "")
                .boardUniversity(dto.getBoardUniversity() != null ? dto.getBoardUniversity() : "")
                .fieldOfStudy(dto.getFieldOfStudy())
                .enrollmentNumber(dto.getEnrollmentNumber())
                .fromYear(dto.getFromYear())
                .toYear(dto.getToYear())
                .currentlyStudying(dto.getCurrentlyStudying())
                .cgpaPercentage(dto.getCgpaPercentage() != null ? dto.getCgpaPercentage() : "")
                .achievements(dto.getAchievements())
                .referencesText(dto.getReferencesText())
                .build();

        return mapEducationToDTO(studentEducationRepository.save(edu));
    }

    @Transactional
    public StudentEducationDTO updateEducation(String email, Long id, StudentEducationDTO dto) {
        StudentProfile profile = getProfileEntityByEmail(email);
        StudentEducation existing = studentEducationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Education record not found: " + id));

        if (!existing.getStudent().getId().equals(profile.getId())) {
            throw new IllegalArgumentException("Unauthorized access to education record.");
        }

        existing.setQualification(dto.getQualification());
        existing.setInstitution(dto.getInstitution());
        existing.setBoardUniversity(dto.getBoardUniversity());
        existing.setFieldOfStudy(dto.getFieldOfStudy());
        existing.setEnrollmentNumber(dto.getEnrollmentNumber());
        existing.setFromYear(dto.getFromYear());
        existing.setToYear(dto.getToYear());
        existing.setCurrentlyStudying(dto.getCurrentlyStudying());
        existing.setCgpaPercentage(dto.getCgpaPercentage());
        existing.setAchievements(dto.getAchievements());
        existing.setReferencesText(dto.getReferencesText());

        return mapEducationToDTO(studentEducationRepository.save(existing));
    }

    @Transactional
    public void deleteEducation(String email, Long id) {
        StudentProfile profile = getProfileEntityByEmail(email);
        StudentEducation existing = studentEducationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Education record not found: " + id));

        if (!existing.getStudent().getId().equals(profile.getId())) {
            throw new IllegalArgumentException("Unauthorized access to education record.");
        }
        studentEducationRepository.delete(existing);
    }

    // Guardian Operations
    public List<StudentGuardianDTO> getGuardianList(String email) {
        StudentProfile profile = getProfileEntityByEmail(email);
        return studentGuardianRepository.findByStudentId(profile.getId())
                .stream().map(this::mapGuardianToDTO).collect(Collectors.toList());
    }

    @Transactional
    public StudentGuardianDTO addGuardian(String email, StudentGuardianDTO dto) {
        StudentProfile profile = getProfileEntityByEmail(email);
        StudentGuardian guardian = StudentGuardian.builder()
                .student(profile)
                .name(dto.getName())
                .relationship(dto.getRelationship())
                .occupation(dto.getOccupation())
                .employer(dto.getEmployer())
                .annualIncome(dto.getAnnualIncome())
                .phone(dto.getPhone())
                .email(dto.getEmail())
                .address(dto.getAddress())
                .supportingDocuments(dto.getSupportingDocuments())
                .build();

        return mapGuardianToDTO(studentGuardianRepository.save(guardian));
    }

    @Transactional
    public void deleteGuardian(String email, Long id) {
        StudentProfile profile = getProfileEntityByEmail(email);
        StudentGuardian existing = studentGuardianRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Guardian record not found: " + id));

        if (!existing.getStudent().getId().equals(profile.getId())) {
            throw new IllegalArgumentException("Unauthorized access to guardian record.");
        }
        studentGuardianRepository.delete(existing);
    }

    // Financial Details
    public StudentFinancialDetailsDTO getFinancialDetails(String email) {
        StudentProfile profile = getProfileEntityByEmail(email);
        StudentFinancialDetails fin = studentFinancialDetailsRepository.findByStudentId(profile.getId()).orElse(null);
        if (fin == null) return null;

        List<StudentGuardian> guardians = studentGuardianRepository.findByStudentId(profile.getId());
        BigDecimal guardianTotal = guardians.stream()
                .map(g -> g.getAnnualIncome() != null ? g.getAnnualIncome() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal studentIncome = fin.getStudentAnnualIncome() != null ? fin.getStudentAnnualIncome() : BigDecimal.ZERO;
        BigDecimal totalFamily = studentIncome.add(guardianTotal);

        return StudentFinancialDetailsDTO.builder()
                .id(fin.getId())
                .studentId(profile.getId())
                .fundingScenario(fin.getFundingScenario())
                .studentEmploymentStatus(fin.getStudentEmploymentStatus())
                .studentOccupation(fin.getStudentOccupation())
                .studentEmployer(fin.getStudentEmployer())
                .studentAnnualIncome(fin.getStudentAnnualIncome())
                .hardshipReason(fin.getHardshipReason())
                .guardianTotalAnnualIncome(guardianTotal)
                .totalFamilyIncome(totalFamily)
                .build();
    }

    @Transactional
    public StudentFinancialDetailsDTO updateFinancialDetails(String email, StudentFinancialDetailsDTO dto) {
        StudentProfile profile = getProfileEntityByEmail(email);
        StudentFinancialDetails fin = studentFinancialDetailsRepository.findByStudentId(profile.getId())
                .orElse(StudentFinancialDetails.builder().student(profile).build());

        fin.setFundingScenario(dto.getFundingScenario());
        fin.setStudentEmploymentStatus(dto.getStudentEmploymentStatus());
        fin.setStudentOccupation(dto.getStudentOccupation());
        fin.setStudentEmployer(dto.getStudentEmployer());
        fin.setStudentAnnualIncome(dto.getStudentAnnualIncome());
        fin.setHardshipReason(dto.getHardshipReason());

        studentFinancialDetailsRepository.save(fin);
        return getFinancialDetails(email);
    }

    // Documents & Verifications
    public List<StudentDocumentDTO> getDocuments(String email) {
        StudentProfile profile = getProfileEntityByEmail(email);
        return studentDocumentRepository.findByStudentId(profile.getId())
                .stream().map(this::mapDocumentToDTO).collect(Collectors.toList());
    }

    public List<StudentVerificationDTO> getVerifications(String email) {
        StudentProfile profile = getProfileEntityByEmail(email);
        return studentVerificationRepository.findByStudentId(profile.getId())
                .stream().map(this::mapVerificationToDTO).collect(Collectors.toList());
    }

    @Transactional
    public StudentProfileDTO submitRegistration(String email) {
        StudentProfile profile = getProfileEntityByEmail(email);
        profile.setRegistrationStatus("SUBMITTED");
        return mapProfileToDTO(studentProfileRepository.save(profile));
    }

    @Transactional(readOnly = true)
    public StudentVerificationStatusDTO getVerificationStatusByEmail(String email) {
        StudentProfile profile = getProfileEntityByEmail(email);

        boolean personalDetailsCompleted = profile.getFirstName() != null && !profile.getFirstName().isBlank() &&
                              profile.getLastName() != null && !profile.getLastName().isBlank();
        boolean aadhaarVerified = Boolean.TRUE.equals(profile.getAadhaarVerified());
        boolean loginAllowed = aadhaarVerified && personalDetailsCompleted;

        var selfieOpt = studentSelfieRepository.findTopByStudentIdOrderByIdDesc(profile.getId());
        String liveSelfieStatus = selfieOpt.isPresent() ? "SUBMITTED" : "NOT_SUBMITTED";
        boolean identityReadiness = Boolean.TRUE.equals(profile.getIdentityVerified());

        String faceVerificationStatus = identityReadiness ? "VERIFIED" : ("PENDING_REVIEW".equalsIgnoreCase(profile.getVerificationReadinessStatus()) ? "PENDING_REVIEW" : "NOT_COMPLETED");
        Double faceMatchScore = identityReadiness ? 0.6185 : null;

        List<StudentDocument> docs = studentDocumentRepository.findByStudentId(profile.getId());
        String documentsStatus = docs.isEmpty() ? "NOT_SUBMITTED" : "SUBMITTED";
        String documentVerificationStatus = docs.isEmpty() ? "NOT_COMPLETED" : (identityReadiness ? "VERIFIED" : "SUBMITTED");

        StudentFinancialDetails fin = studentFinancialDetailsRepository.findByStudentId(profile.getId()).orElse(null);
        boolean hasFinData = fin != null && (fin.getFundingScenario() != null || (fin.getStudentAnnualIncome() != null && fin.getStudentAnnualIncome().compareTo(BigDecimal.ZERO) > 0));
        String financialDetailsStatus = hasFinData ? "COMPLETED" : "NOT_SUBMITTED";

        String readinessStatus = identityReadiness ? "VERIFIED"
                : (profile.getVerificationReadinessStatus() != null ? profile.getVerificationReadinessStatus() : "NOT_READY");

        return StudentVerificationStatusDTO.builder()
                .studentId(profile.getId())
                .personalDetailsCompleted(personalDetailsCompleted)
                .aadhaarVerified(aadhaarVerified)
                .emailVerified(true)
                .loginAllowed(loginAllowed)
                .liveSelfieStatus(liveSelfieStatus)
                .faceVerificationStatus(faceVerificationStatus)
                .faceVerified(identityReadiness)
                .faceMatchScore(faceMatchScore)
                .documentsStatus(documentsStatus)
                .documentVerificationStatus(documentVerificationStatus)
                .financialDetailsStatus(financialDetailsStatus)
                .financialVerificationStatus("NOT_SUBMITTED")
                .verificationCaseStatus(profile.getVerificationReadinessStatus() != null ? profile.getVerificationReadinessStatus() : "NONE")
                .identityReadiness(identityReadiness)
                .readinessStatus(readinessStatus)
                .websiteAccessStatus("Available")
                .scholarshipApplicationLocked(!identityReadiness)
                .hasScholarshipApplication(false)
                .scholarshipApplicationStatus("NOT_SUBMITTED")
                .verificationNotes("Identity Readiness: " + readinessStatus)
                .build();
    }

    @Transactional(readOnly = true)
    public StudentDashboardDTO getStudentDashboard(String email) {
        StudentProfile profile = getProfileEntityByEmail(email);
        StudentProfileDTO profileDTO = mapProfileToDTO(profile);
        StudentVerificationStatusDTO vStatus = getVerificationStatusByEmail(email);
        List<StudentDocumentDTO> docs = getDocuments(email);

        long uploadedDocsCount = docs.stream().filter(StudentDocumentDTO::getIsUploaded).count();
        long requiredDocsCount = docs.size();

        return StudentDashboardDTO.builder()
                .profile(profileDTO)
                .verificationStatus(vStatus)
                .recommendedScholarships(new ArrayList<>())
                .recentActivity(new ArrayList<>())
                .aiRecommendations(new ArrayList<>())
                .totalApplications(0L)
                .shortlistedCount(0L)
                .inReviewCount(0L)
                .awardedCount(0L)
                .eligibleScholarshipsCount(0L)
                .uploadedDocumentsCount(uploadedDocsCount)
                .totalRequiredDocumentsCount(requiredDocsCount)
                .profileCompletenessPercentage(80)
                .currentWorkflowStage(profile.getRegistrationStatus() != null ? profile.getRegistrationStatus() : "DRAFT")
                .accountStatus("ACTIVE")
                .emailVerified(true)
                .build();
    }

    // Helper Mapping Methods
    public StudentProfileDTO mapProfileToDTO(StudentProfile p) {
        return StudentProfileDTO.builder()
                .id(p.getId())
                .userId(p.getUserId())
                .email(p.getEmail())
                .firstName(p.getFirstName())
                .lastName(p.getLastName())
                .dob(p.getDob())
                .gender(p.getGender())
                .flatNo(p.getFlatNo())
                .streetAddress(p.getStreetAddress())
                .pinCode(p.getPinCode())
                .city(p.getCity())
                .state(p.getState())
                .country(p.getCountry())
                .phone(p.getPhone())
                .alternatePhone(p.getAlternatePhone())
                .aadhaarNumber(p.getAadhaarNumber())
                .aadhaarVerified(p.getAadhaarVerified())
                .profilePhotoUrl(p.getProfilePhotoUrl())
                .registrationStatus(p.getRegistrationStatus())
                .createdAt(p.getCreatedAt())
                .updatedAt(p.getUpdatedAt())
                .build();
    }

    private StudentEducationDTO mapEducationToDTO(StudentEducation e) {
        return StudentEducationDTO.builder()
                .id(e.getId())
                .studentId(e.getStudent().getId())
                .qualification(e.getQualification())
                .institution(e.getInstitution())
                .boardUniversity(e.getBoardUniversity())
                .fieldOfStudy(e.getFieldOfStudy())
                .enrollmentNumber(e.getEnrollmentNumber())
                .fromYear(e.getFromYear())
                .toYear(e.getToYear())
                .currentlyStudying(e.getCurrentlyStudying())
                .cgpaPercentage(e.getCgpaPercentage())
                .achievements(e.getAchievements())
                .referencesText(e.getReferencesText())
                .build();
    }

    private StudentGuardianDTO mapGuardianToDTO(StudentGuardian g) {
        return StudentGuardianDTO.builder()
                .id(g.getId())
                .studentId(g.getStudent().getId())
                .name(g.getName())
                .relationship(g.getRelationship())
                .occupation(g.getOccupation())
                .employer(g.getEmployer())
                .annualIncome(g.getAnnualIncome())
                .phone(g.getPhone())
                .email(g.getEmail())
                .address(g.getAddress())
                .supportingDocuments(g.getSupportingDocuments())
                .build();
    }

    public StudentDocumentDTO mapDocumentToDTO(StudentDocument d) {
        return StudentDocumentDTO.builder()
                .id(d.getId())
                .studentId(d.getStudent().getId())
                .documentName(d.getDocumentName())
                .documentType(d.getDocumentType())
                .isRequired(d.getIsRequired())
                .isUploaded(d.getIsUploaded())
                .filePath(d.getFilePath())
                .bucketName(d.getBucketName())
                .objectKey(d.getObjectKey())
                .originalFileName(d.getOriginalFileName())
                .contentType(d.getContentType())
                .fileSize(d.getFileSize())
                .uploadedAt(d.getUploadedAt())
                .uploadDate(d.getUploadDate())
                .uploader(d.getUploader())
                .build();
    }

    private StudentVerificationDTO mapVerificationToDTO(StudentVerification v) {
        return StudentVerificationDTO.builder()
                .id(v.getId())
                .studentId(v.getStudent().getId())
                .verificationStage(v.getVerificationStage())
                .verificationType(v.getVerificationType())
                .status(v.getStatus())
                .remarks(v.getRemarks())
                .verifiedBy(v.getVerifiedBy())
                .verifiedDate(v.getVerifiedDate())
                .build();
    }
}
