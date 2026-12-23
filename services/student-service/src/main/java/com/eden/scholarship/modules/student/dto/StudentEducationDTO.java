package com.eden.scholarship.modules.student.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentEducationDTO {

    private Long id;
    private Long studentId;
    private String qualification;
    private String institution;
    private String boardUniversity;
    private String fieldOfStudy;
    private String enrollmentNumber;
    private Integer fromYear;
    private Integer toYear;
    private Boolean currentlyStudying;
    private String cgpaPercentage;
    private String achievements;
    private String referencesText;
}
