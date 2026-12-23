package com.eden.scholarship.modules.auth.controller;

import com.eden.scholarship.modules.auth.dto.AadhaarOtpResponse;
import com.eden.scholarship.modules.auth.dto.SendAadhaarOtpRequest;
import com.eden.scholarship.modules.auth.dto.VerifyAadhaarOtpRequest;
import com.eden.scholarship.modules.auth.service.AadhaarOtpService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth/aadhaar")
@CrossOrigin(origins = "*")
public class AadhaarOtpController {

    @Autowired
    private AadhaarOtpService aadhaarOtpService;

    @PostMapping("/send-otp")
    public ResponseEntity<AadhaarOtpResponse> sendAadhaarOtp(@Valid @RequestBody SendAadhaarOtpRequest req) {
        AadhaarOtpResponse response = aadhaarOtpService.sendAadhaarOtp(req);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<AadhaarOtpResponse> verifyAadhaarOtp(@Valid @RequestBody VerifyAadhaarOtpRequest req) {
        AadhaarOtpResponse response = aadhaarOtpService.verifyAadhaarOtp(req);
        return ResponseEntity.ok(response);
    }
}
