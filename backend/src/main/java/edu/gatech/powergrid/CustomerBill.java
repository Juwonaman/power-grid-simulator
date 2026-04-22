package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.HashMap;
import java.util.UUID;

public class CustomerBill {

    private final String id;
    private Money amountDue;
    private boolean isPaid;
    private final Customer customer;
    private HashMap<Integer, Integer> customerPowerUsageByCycle;
    private Money powerUsageCost;
    private Money maintenanceCost;


    public CustomerBill(Customer customer) {
        this.id = UUID.randomUUID().toString();
        this.customer = customer;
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

    public void calculatePowerUsageCost(){
        this.powerUsageCost = Money.of(0.0, "USD");
    }

    public void calculateMaintenanceCost(){
        this.maintenanceCost = Money.of(0.0, "USD");
    }

    public void calculateAmountDue(){
        this.amountDue = this.maintenanceCost.add(this.powerUsageCost);
    }
}