package com.eden.scholarship.modules.student.dto;

import lombok.*;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentOrganizationDTO {
    private Long id;
    private String name;
    private String organizationName;
    private String logo;
    private String description;
    private String officeAddress;
    private String state;
    private String district;
    private String location;
    private String category;
    private String organizationType;
    private String verificationStatus;
    private String officialEmail;
    private String officialPhone;
    private String website;
    private long scholarshipsCount;
    private List<Map<String, Object>> offeredScholarships;
}
