package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.UUID;

public class MaintenanceIssue {

    private final String id;
    private Employee employee;
    private int hourlyRequirement;
    private Money materialsCost;
    private Money amountDue;
    private final Facility facility;
    private boolean issueSubmitted;
    private boolean issueResolved;


    public MaintenanceIssue(int hourlyRequirement, Money materialsCost, Facility facility) {
        this.id = UUID.randomUUID().toString();
        this.hourlyRequirement = hourlyRequirement;
        this.materialsCost = materialsCost;
        this.facility = facility;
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
        return amountDue;
    }

    public Facility getFacility() {
        return facility;
    }

    private void calculateAmountDue(){
        this.amountDue = (this.employee.getHourlyRate().multiply(this.hourlyRequirement)).add(this.materialsCost);
    }

}