package com.eden.scholarship.modules.organization.repository;

import com.eden.scholarship.modules.organization.entity.OrganizationDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrganizationDocumentRepository extends JpaRepository<OrganizationDocument, Long> {

    List<OrganizationDocument> findByOrganizationId(Long organizationId);

    List<OrganizationDocument> findByOrganizationIdAndOwnerMemberId(Long organizationId, Long ownerMemberId);

    Optional<OrganizationDocument> findByOrganizationIdAndDocumentType(Long organizationId, String documentType);
}
