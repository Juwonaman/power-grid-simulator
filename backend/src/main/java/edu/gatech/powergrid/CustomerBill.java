package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.Date;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

public class CustomerBill {

    private final String id;
    private Money amountDue;
    private final Customer customer;
    private Money powerUsageCost;
    private Money maintenanceCost;
    private double customerPowerUsage;
    private final BillingCycle billingCycle;
    private final AuditLog auditLog = AuditLog.getInstance();

    public CustomerBill(Customer customer, BillingCycle billingCycle) {
        this.id = UUID.randomUUID().toString();
        this.customer = customer;
        this.billingCycle = billingCycle;
        this.calculatePowerUsageCost();
        this.calculateMaintenanceCost();
        this.calculateAmountDue();
    }

    public String getId() {
        return id;
    }

    public Money getAmountDue() {
        return amountDue;
    }

    public Customer getCustomer() {
        return customer;
    }

    public Money getPowerUsageCost() {
        return powerUsageCost;
    }

    public Money getMaintenanceCost() {
        return maintenanceCost;
    }

    public double getCustomerPowerUsage() {
        return customerPowerUsage;
    }

    public BillingCycle getBillingCycle() {
        return billingCycle;
    }

    public void calculatePowerUsageCost() {
        Date startDate = this.billingCycle.getStartDate();
        Date endDate = this.billingCycle.getEndDate();

        Money companyRate = this.billingCycle
                .getPowerCompany()
                .getStandardRate(this.customer.isCommercialResident());

        long billingCycleHours = TimeUnit.MILLISECONDS.toHours(
                endDate.getTime() - startDate.getTime()
        );

        double outageHours = calculateOutageHoursForCustomer();

        double poweredHours = Math.max(0, billingCycleHours - outageHours);
        double poweredDays = poweredHours / 24.0;

        this.customerPowerUsage = this.customer.getPowerUsagePerDay() * poweredDays;
        this.powerUsageCost = companyRate.multiply(customerPowerUsage);
    }

    public void calculateMaintenanceCost() {
        Money recurringMaintenanceCost = Money.of(0.0, "USD");

        for (Substation substation : this.billingCycle.getPowerCompany().getSubstations()) {
            recurringMaintenanceCost = recurringMaintenanceCost.add(
                    substation.getRecurringMaintenanceCost()
            );
        }

        for (Transformer transformer : this.billingCycle.getPowerCompany().getTransformers()) {
            recurringMaintenanceCost = recurringMaintenanceCost.add(
                    transformer.getRecurringMaintenanceCost()
            );
        }

        int totalCustomersCount = this.billingCycle.getPowerCompany().getCustomers().size();

        if (totalCustomersCount == 0) {
            auditLog.record("ERROR", "CustomerBill", this.id, "Cannot calculate maintenance cost because there are no customers", this.billingCycle.getPowerCompany().getShortName());
            throw new RuntimeException("No Customers, cannot create Customer Bill");
        }

        this.maintenanceCost = recurringMaintenanceCost.divide(totalCustomersCount);
    }

    private double calculateOutageHoursForCustomer() {
        double outageHours = 0;

        Transformer customerTransformer = customer.getTransformer();
        Substation customerSubstation = customerTransformer.getSubstation();
        PowerPlant customerPowerPlant = customerSubstation.getPowerPlant();

        for (MaintenanceIssue issue : billingCycle.getPowerCompany().getMaintenanceIssues()) {
            Facility issueFacility = issue.getFacility();

            boolean affectsCustomer =
                    issueFacility == customerTransformer ||
                            issueFacility == customerSubstation ||
                            issueFacility == customerPowerPlant;

            if (affectsCustomer) {
                outageHours += calculateOutageHoursDuringBillingCycle(issue);
            }
        }

        return outageHours;
    }

    private double calculateOutageHoursDuringBillingCycle(MaintenanceIssue issue) {
        Date issueStart = issue.getIssueDate();
        Date issueEnd = issue.getResolvedDate();

        if (issueEnd == null) {
            return 0;
        }

        Date billingStart = billingCycle.getStartDate();
        Date billingEnd = billingCycle.getEndDate();

        if (!issueStart.before(billingEnd) || !issueEnd.after(billingStart)) {
            return 0;
        }

        Date overlapStart = issueStart.after(billingStart) ? issueStart : billingStart;
        Date overlapEnd = issueEnd.before(billingEnd) ? issueEnd : billingEnd;

        long overlapMillis = overlapEnd.getTime() - overlapStart.getTime();
        return overlapMillis / (1000.0 * 60 * 60);
    }

    public void calculateAmountDue(){
        this.amountDue = this.maintenanceCost.add(this.powerUsageCost);
    }
}
