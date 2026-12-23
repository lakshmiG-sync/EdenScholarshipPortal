package com.eden.scholarship.enums;

/**
 * Organization-scoped member roles.
 * Organization hierarchy: Organization -> Owner -> Verifier / Transaction Manager.
 */
public enum OrganizationMemberRole {
    ORGANIZATION_OWNER,
    VERIFIER,
    TRANSACTION_MANAGER
}
