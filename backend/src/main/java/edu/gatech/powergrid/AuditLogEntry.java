package edu.gatech.powergrid;

import java.util.Date;
import java.util.UUID;

public class AuditLogEntry {

    private final String id;
    private final Date timestamp;
    private final String action;
    private final String entityType;
    private final String entityId;
    private final String message;
    private final String powerCompanyShortName;

    public AuditLogEntry(
            String action,
            String entityType,
            String entityId,
            String message,
            String powerCompanyShortName
    ) {
        this.id = UUID.randomUUID().toString();
        this.timestamp = new Date();
        this.action = action;
        this.entityType = entityType;
        this.entityId = entityId;
        this.message = message;
        this.powerCompanyShortName = powerCompanyShortName;
    }

    public String getId() {
        return id;
    }

    public Date getTimestamp() {
        return timestamp;
    }

    public String getAction() {
        return action;
    }

    public String getEntityType() {
        return entityType;
    }

    public String getEntityId() {
        return entityId;
    }

    public String getMessage() {
        return message;
    }

    public String getPowerCompanyShortName() {
        return powerCompanyShortName;
    }
}