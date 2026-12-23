package com.eden.scholarship.security;

import com.eden.scholarship.modules.auth.entity.User;
import com.eden.scholarship.enums.UserStatus;
import com.eden.scholarship.modules.auth.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));

        if (user.getStatus() == UserStatus.SUSPENDED) {
            throw new DisabledException("Your administrative account has been SUSPENDED by platform administration.");
        }

        List<GrantedAuthority> authorities = new ArrayList<>();
        String roleName = user.getRole().name();
        authorities.add(new SimpleGrantedAuthority("ROLE_" + roleName));

        // Treat ADMIN as equivalent to SUPER_ADMIN during migration/transition
        if (user.getRole() == com.eden.scholarship.enums.Role.ADMIN || user.getRole() == com.eden.scholarship.enums.Role.SUPER_ADMIN) {
            authorities.add(new SimpleGrantedAuthority("ROLE_SUPER_ADMIN"));
            authorities.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
        } else if (user.getRole() == com.eden.scholarship.enums.Role.ORGANIZATION_ADMIN) {
            authorities.add(new SimpleGrantedAuthority("ROLE_ORGANIZATION_ADMIN"));
            authorities.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
        } else if (user.getRole() == com.eden.scholarship.enums.Role.STUDENT_ADMIN) {
            authorities.add(new SimpleGrantedAuthority("ROLE_STUDENT_ADMIN"));
            authorities.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
        }

        boolean enabled = user.getStatus() == UserStatus.ACTIVE || user.getStatus() == UserStatus.PENDING;

        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPasswordHash(),
                enabled,
                true,
                true,
                true,
                authorities
        );
    }
}
