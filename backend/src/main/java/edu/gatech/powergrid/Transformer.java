package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.HashMap;

public class Transformer extends Facility {

    private Money recurringMaintenanceCost;
    private HashMap<String, Customer> customers;

    public Transformer(Money initialBuildingCost, int xCoordinate, int yCoordinate, int maxDistance, int maxConnections) {
        super(initialBuildingCost, xCoordinate, yCoordinate, maxDistance, maxConnections);
    }

    @Override
    boolean validateMaxConnections() {
        return customers.size() <= this.maxConnections;
    }

    boolean addNewConnection(Customer customer) {
        if (validateMaxConnections() && validateMaxDistance(customer.getxCoordinate(), customer.getyCoordinate())){
            this.customers.put(customer.getAccountId(), customer);
            return true;
        }
        return false;
    }

    public Money getRecurringMaintenanceCost() {
        return recurringMaintenanceCost;
    }

    public void setRecurringMaintenanceCost(Money recurringMaintenanceCost) {
        this.recurringMaintenanceCost = recurringMaintenanceCost;
    }
}