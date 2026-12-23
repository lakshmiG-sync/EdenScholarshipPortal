package com.eden.scholarship.modules.ai.face;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FaceMatchResult {

    private Double faceMatchScore;
    private Boolean matched;
    private String notes;
}
