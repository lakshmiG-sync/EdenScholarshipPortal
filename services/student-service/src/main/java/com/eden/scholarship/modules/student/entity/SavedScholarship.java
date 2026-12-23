package com.eden.scholarship.modules.student.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "saved_scholarships", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"student_id", "scholarship_id"})
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SavedScholarship {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private StudentProfile student;

    @Column(name = "scholarship_id", nullable = false)
    private Long scholarshipId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
