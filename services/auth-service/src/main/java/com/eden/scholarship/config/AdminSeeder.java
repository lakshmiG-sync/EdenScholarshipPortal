package com.eden.scholarship.config;

import com.eden.scholarship.modules.auth.entity.User;
import com.eden.scholarship.enums.Role;
import com.eden.scholarship.enums.UserStatus;
import com.eden.scholarship.modules.auth.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class AdminSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        String adminEmail = "admin@sfs.com";
        Optional<User> adminOpt = userRepository.findByEmail(adminEmail);

        if (adminOpt.isPresent()) {
            User admin = adminOpt.get();
            if (admin.getRole() == Role.ADMIN) {
                admin.setRole(Role.SUPER_ADMIN);
                userRepository.save(admin);
                System.out.println("Normalized admin@sfs.com role from ADMIN to SUPER_ADMIN.");
            }
        } else {
            User admin = User.builder()
                    .email(adminEmail)
                    .passwordHash(passwordEncoder.encode("AdminPassword123!"))
                    .role(Role.SUPER_ADMIN)
                    .status(UserStatus.ACTIVE)
                    .emailVerified(true)
                    .build();

            userRepository.save(admin);
            System.out.println("Default Super Admin account (admin@sfs.com) created with SUPER_ADMIN role.");
        }
    }
}
