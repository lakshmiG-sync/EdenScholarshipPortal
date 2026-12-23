package com.eden.scholarship.modules.auth.dto;

import com.eden.scholarship.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private String token;
    private Role role;
    private Long userId;
    private String email;
    private String message;
}
