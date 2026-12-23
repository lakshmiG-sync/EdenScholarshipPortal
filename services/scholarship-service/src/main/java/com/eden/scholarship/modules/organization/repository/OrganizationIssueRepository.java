package com.eden.scholarship.modules.organization.repository;

import com.eden.scholarship.modules.organization.entity.OrganizationIssue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrganizationIssueRepository extends JpaRepository<OrganizationIssue, Long> {

    List<OrganizationIssue> findByStatusOrderByCreatedAtDesc(String status);

    Optional<OrganizationIssue> findByTicketNumber(String ticketNumber);

    List<OrganizationIssue> findByOrganizationIdOrderByCreatedAtDesc(Long organizationId);

    @Query("SELECT i FROM OrganizationIssue i WHERE " +
           "(:query IS NULL OR :query = '' OR LOWER(i.organizationName) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(i.ticketNumber) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(i.subject) LIKE LOWER(CONCAT('%', :query, '%'))) AND " +
           "(:status IS NULL OR :status = 'ALL' OR i.status = :status) " +
           "ORDER BY i.createdAt DESC")
    List<OrganizationIssue> searchAndFilterIssues(@Param("query") String query, @Param("status") String status);
}
