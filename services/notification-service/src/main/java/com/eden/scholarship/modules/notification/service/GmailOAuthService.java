package com.eden.scholarship.modules.notification.service;

import com.google.api.client.auth.oauth2.Credential;
import com.google.api.client.extensions.java6.auth.oauth2.AuthorizationCodeInstalledApp;
import com.google.api.client.extensions.jetty.auth.oauth2.LocalServerReceiver;
import com.google.api.client.googleapis.auth.oauth2.GoogleAuthorizationCodeFlow;
import com.google.api.client.googleapis.auth.oauth2.GoogleClientSecrets;
import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.google.api.client.util.store.FileDataStoreFactory;
import com.google.api.services.gmail.Gmail;
import com.google.api.services.gmail.GmailScopes;
import lombok.Getter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.io.InputStreamReader;
import java.net.BindException;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.List;

@Service
public class GmailOAuthService {

    private static final Logger log = LoggerFactory.getLogger(GmailOAuthService.class);
    private static final String APPLICATION_NAME = "EDEN Scholarship Platform";
    private static final GsonFactory JSON_FACTORY = GsonFactory.getDefaultInstance();
    private static final List<String> SCOPES = Collections.singletonList(GmailScopes.GMAIL_SEND);
    private static final String USER_ID = "edenscholarshipadmin";

    @Value("${app.gmail.sender:edenscholarshipadmin@gmail.com}")
    @Getter
    private String senderEmail;

    @Value("${app.gmail.credentials-file:../../secrets/gmail-oauth.json}")
    private String credentialsFilePath;

    @Value("${app.gmail.tokens-dir:../../secrets/gmail-token}")
    private String tokensDirPath;

    private Gmail gmailService;

    @PostConstruct
    public void init() {
        try {
            this.gmailService = loadGmailClient(false);
            if (this.gmailService != null) {
                log.info("[GMAIL OAUTH] Stored OAuth 2.0 refresh token loaded successfully for: {}", senderEmail);
            } else {
                log.info("[GMAIL OAUTH] No stored OAuth refresh token found. First-time browser authorization will be performed on first email request.");
            }
        } catch (Exception e) {
            log.warn("[GMAIL OAUTH] Startup token check info: {}", e.getMessage());
        }
    }

    public synchronized Gmail getGmailService() {
        if (this.gmailService == null) {
            try {
                this.gmailService = loadGmailClient(true);
            } catch (Exception e) {
                log.error("[GMAIL OAUTH] Gmail API authorization failed: {}", e.getMessage());
                throw new IllegalStateException("Gmail API OAuth 2.0 authorization is missing or invalid: " + e.getMessage(), e);
            }
        }
        return this.gmailService;
    }

    private Gmail loadGmailClient(boolean allowInteractiveAuth) throws Exception {
        NetHttpTransport httpTransport = GoogleNetHttpTransport.newTrustedTransport();

        File secretsFile = resolveFile(credentialsFilePath, "secrets/gmail-oauth.json", "../secrets/gmail-oauth.json", "../../secrets/gmail-oauth.json");
        if (!secretsFile.exists()) {
            throw new FileNotFoundException("OAuth client secrets file not found at " + secretsFile.getAbsolutePath());
        }

        File tokensFolder = resolveFile(tokensDirPath, "secrets/gmail-token", "../secrets/gmail-token", "../../secrets/gmail-token");
        if (!tokensFolder.exists()) {
            tokensFolder.mkdirs();
        }

        GoogleClientSecrets clientSecrets;
        try (InputStreamReader reader = new InputStreamReader(new FileInputStream(secretsFile), StandardCharsets.UTF_8)) {
            clientSecrets = GoogleClientSecrets.load(JSON_FACTORY, reader);
        }

        FileDataStoreFactory dataStoreFactory = new FileDataStoreFactory(tokensFolder);

        GoogleAuthorizationCodeFlow flow = new GoogleAuthorizationCodeFlow.Builder(
                httpTransport, JSON_FACTORY, clientSecrets, SCOPES)
                .setDataStoreFactory(dataStoreFactory)
                .setAccessType("offline")
                .setApprovalPrompt("force")
                .build();

        Credential credential = flow.loadCredential(USER_ID);

        if (credential == null || credential.getRefreshToken() == null) {
            if (!allowInteractiveAuth) {
                return null;
            }
            log.info("[GMAIL OAUTH] No valid stored refresh token found in {}. Opening local browser for one-time authorization...", tokensFolder.getAbsolutePath());
            LocalServerReceiver receiver;
            try {
                receiver = new LocalServerReceiver.Builder().setPort(8888).build();
            } catch (Exception ex) {
                receiver = new LocalServerReceiver.Builder().setPort(-1).build();
            }
            try {
                credential = new AuthorizationCodeInstalledApp(flow, receiver).authorize(USER_ID);
            } catch (BindException e) {
                receiver = new LocalServerReceiver.Builder().setPort(-1).build();
                credential = new AuthorizationCodeInstalledApp(flow, receiver).authorize(USER_ID);
            }
            log.info("[GMAIL OAUTH] Authorization completed successfully. Refresh token stored in {} for future background use.", tokensFolder.getAbsolutePath());
        }

        return new Gmail.Builder(httpTransport, JSON_FACTORY, credential)
                .setApplicationName(APPLICATION_NAME)
                .build();
    }

    private File resolveFile(String preferredPath, String altPath1, String altPath2, String altPath3) {
        File f1 = new File(preferredPath);
        if (f1.exists()) return f1;
        File f2 = new File(altPath1);
        if (f2.exists()) return f2;
        File f3 = new File(altPath2);
        if (f3.exists()) return f3;
        File f4 = new File(altPath3);
        if (f4.exists()) return f4;
        return f1;
    }
}
