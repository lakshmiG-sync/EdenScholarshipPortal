package com.eden.scholarship.modules.student.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_education")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentEducation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private StudentProfile student;

    @Column(nullable = false)
    private String qualification;

    @Column(nullable = false)
    private String institution;

    @Column(name = "board_university", nullable = false)
    private String boardUniversity;

    @Column(name = "field_of_study")
    private String fieldOfStudy;

    @Column(name = "enrollment_number")
    private String enrollmentNumber;

    @Column(name = "from_year")
    private Integer fromYear;

    @Column(name = "to_year")
    private Integer toYear;

    @Column(name = "currently_studying")
    private Boolean currentlyStudying;

    @Column(name = "cgpa_percentage", nullable = false)
    private String cgpaPercentage;

    private String achievements;

    @Column(name = "references_text")
    private String referencesText;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.currentlyStudying == null) this.currentlyStudying = false;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
