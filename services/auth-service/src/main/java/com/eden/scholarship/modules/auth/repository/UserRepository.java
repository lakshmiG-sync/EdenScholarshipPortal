package com.eden.scholarship.modules.auth.repository;

import com.eden.scholarship.modules.auth.entity.User;
import com.eden.scholarship.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Boolean existsByEmail(String email);

    long countByRole(Role role);

    long countByRoleAndCreatedAtAfter(Role role, LocalDateTime createdAt);

    List<User> findByRoleIn(List<Role> roles);
}
