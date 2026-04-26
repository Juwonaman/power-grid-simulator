package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.Date;
import java.util.HashMap;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

public class CustomerBill {

    private final String id;
    private Money amountDue;
    private boolean isPaid;
    private final Customer customer;
    private Money powerUsageCost;
    private Money maintenanceCost;
    private double customerPowerUsage;
    private final BillingCycle billingCycle;

    public CustomerBill(Customer customer, BillingCycle billingCycle) {
        this.id = UUID.randomUUID().toString();
        this.customer = customer;
        this.billingCycle = billingCycle;
        this.calculatePowerUsageCost();
        this.calculateMaintenanceCost();
        this.calculateAmountDue();
    }

    public boolean isPaid() {
        return isPaid;
    }

    public void setPaid(boolean paid) {
        isPaid = paid;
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
                outageHours += issue.getHourlyRequirement();
            }
        }

        return outageHours;
    }

    public void calculateAmountDue(){
        this.amountDue = this.maintenanceCost.add(this.powerUsageCost);
    }
}