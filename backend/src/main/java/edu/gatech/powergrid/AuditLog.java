package edu.gatech.powergrid;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class AuditLog {

    private static AuditLog instance;

    private final List<AuditLogEntry> entries;

    private AuditLog() {
        this.entries = new ArrayList<>();
    }

    public static AuditLog getInstance() {
        if (instance == null) {
            instance = new AuditLog();
        }

        return instance;
    }

    public void record(
            String action,
            String entityType,
            String entityId,
            String message,
            String powerCompanyShortName
    ) {
        AuditLogEntry entry = new AuditLogEntry(
                action,
                entityType,
                entityId,
                message,
                powerCompanyShortName
        );

        entries.add(entry);
    }

    public List<AuditLogEntry> getEntries() {
        List<AuditLogEntry> reversedEntries = new ArrayList<>(entries);
        Collections.reverse(reversedEntries);
        return reversedEntries;
    }

    public List<AuditLogEntry> getEntriesForPowerCompany(String shortName) {
        List<AuditLogEntry> matchingEntries = new ArrayList<>();

        for (AuditLogEntry entry : entries) {
            if (entry.getPowerCompanyShortName() != null &&
                    entry.getPowerCompanyShortName().equalsIgnoreCase(shortName)) {
                matchingEntries.add(entry);
            }
        }

        Collections.reverse(matchingEntries);
        return matchingEntries;
    }

    public void clear() {
        entries.clear();
    }
}