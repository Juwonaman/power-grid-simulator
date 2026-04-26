package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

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


    public MaintenanceIssue(SeverityLevel severityLevel, Facility facility, String description) {
        this.id = UUID.randomUUID().toString();
        this.severityLevel = severityLevel;
        this.hourlyRequirement = severityLevel.getRandomHours();
        this.materialsCost = severityLevel.getRandomMaterialCost();
        this.facility = facility;
        this.description = description;
        this.issueResolved = false;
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

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public SeverityLevel getSeverityLevel() {
        return severityLevel;
    }

    private void assignEmployee(Employee employee){
        if (employee.getPowerCompany().getShortName().equalsIgnoreCase(this.facility.getPowerCompany().getShortName())){
            this.setEmployee(employee);
        }
        else {
            throw new RuntimeException("Employee Must work for PowerCompany");
        }
        this.calculateAmountDue();
        this.setIssueResolved(true);
    }
}