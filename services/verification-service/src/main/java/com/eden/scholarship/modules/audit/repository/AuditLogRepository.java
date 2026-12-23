package com.eden.scholarship.modules.audit.repository;

import com.eden.scholarship.modules.audit.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findAllByOrderByIdDesc();
    List<AuditLog> findByEntityTypeOrderByIdDesc(String entityType);
    List<AuditLog> findByActorEmailOrderByIdDesc(String actorEmail);
}
