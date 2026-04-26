package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.Date;
import java.util.UUID;

public class MaintenanceIssue {

    private final String id;
    private String description;
    private Employee employee;
    private int hourlyRequirement;
    private Money materialsCost;
    private Money amountDue;
    private final Facility facility;
    private boolean issueResolved;
    private final SeverityLevel severityLevel;
    private final Date issueDate;
    private Date resolvedDate;
    private final AuditLog auditLog = AuditLog.getInstance();


    public MaintenanceIssue(SeverityLevel severityLevel, Facility facility, String description, Date issueDate) {
        this.id = UUID.randomUUID().toString();
        this.severityLevel = severityLevel;
        this.hourlyRequirement = severityLevel.getRandomHours();
        this.materialsCost = severityLevel.getRandomMaterialCost();
        this.facility = facility;
        this.description = description;
        this.issueResolved = false;
        this.issueDate = issueDate;
        this.resolvedDate = null;
        this.employee = null;
    }

    public String getId() {
        return id;
    }

    public Employee getEmployee() {
        return employee;
    }

    public void setEmployee(Employee employee) {
        this.employee = employee;
    }

    public int getHourlyRequirement() {
        return hourlyRequirement;
    }

    public void setHourlyRequirement(int hourlyRequirement) {
        this.hourlyRequirement = hourlyRequirement;
    }

    public boolean isIssueResolved() {
        return issueResolved;
    }

    public void setIssueResolved(boolean issueResolved) {
        this.issueResolved = issueResolved;
    }

    public Money getMaterialsCost() {
        return materialsCost;
    }

    public void setMaterialsCost(Money materialsCost) {
        this.materialsCost = materialsCost;
    }

    public Money getAmountDue() {
        if (amountDue == null || getEmployee() == null){
            auditLog.record("ERROR", "MaintenanceIssue", this.id, "Cannot calculate amount due until an employee is assigned", this.facility.getPowerCompany().getShortName());
            throw new RuntimeException("Cannot calculate amount due until an Employee is assigned");
        }
        return amountDue;
    }

    public Facility getFacility() {
        return facility;
    }

    private void calculateAmountDue(){
        this.amountDue = (this.employee.getHourlyRate().multiply(this.hourlyRequirement)).add(this.materialsCost);
    }

    public Date getIssueDate() {
        return issueDate;
    }

    public Date getResolvedDate() {
        return resolvedDate;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public SeverityLevel getSeverityLevel() {
        return severityLevel;
    }

    public void assignEmployee(Employee employee) {

        if (this.isIssueResolved() || this.employee != null){
            auditLog.record("ERROR", "MaintenanceIssue", this.id, "Cannot assign employee because maintenance issue is already assigned/resolved", this.facility.getPowerCompany().getShortName());
            throw new RuntimeException("Maintenance issue is already assigned and resolved");
        }

        if (employee.getPowerCompany() == null || !employee.getPowerCompany().getShortName().equalsIgnoreCase(this.facility.getPowerCompany().getShortName())) {
            auditLog.record("ERROR", "MaintenanceIssue", this.id, "Cannot assign employee because they do not belong to the required power company", this.facility.getPowerCompany().getShortName());
            throw new RuntimeException("Employee Must work for PowerCompany before being assigned to a maintenance issue");
        }

        if (employee.getStartDate().after(this.issueDate)) {
            auditLog.record("ERROR", "MaintenanceIssue", this.id, "Cannot assign employee because start date is after maintenance issue date", this.facility.getPowerCompany().getShortName());
            throw new RuntimeException("Employee start date must be before the maintenance issue date");
        }

        this.setEmployee(employee);
        this.calculateAmountDue();
        this.resolvedDate = calculateResolvedDate();
        this.setIssueResolved(true);
        auditLog.record("ASSIGN", "MaintenanceIssue", this.id, "Assigned employee " + employee.getName() + " to maintenance issue " + this.id, this.facility.getPowerCompany().getShortName()
        );
    }

    private Date calculateResolvedDate() {
        long issueTimeMillis = this.issueDate.getTime();
        long repairTimeMillis = this.hourlyRequirement * 60L * 60L * 1000L;

        return new Date(issueTimeMillis + repairTimeMillis);
    }
}
