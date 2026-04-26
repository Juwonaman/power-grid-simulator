package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.HashMap;

public class Transformer extends Facility {

    //Consider Adding canceled customer

    private Money recurringMaintenanceCost;
    private HashMap<String, Customer> customers;
    private final Substation substation;

    public Transformer(Money initialBuildingCost, int xCoordinate, int yCoordinate, int maxDistance, int maxConnections, Money recurringMaintenanceCost, Substation substation) {
        super(initialBuildingCost, xCoordinate, yCoordinate, maxDistance, maxConnections);
        this.recurringMaintenanceCost = recurringMaintenanceCost;
        this.substation = substation;
        this.customers = new HashMap<>();
    }

    @Override
    public PowerCompany getPowerCompany() {
        return this.getSubstation().getPowerCompany();
    }

    @Override
    boolean validateMaxConnections() {
        return customers.size() < this.maxConnections;
    }

    Customer addCustomer(String name, int xCoordinate, int yCoordinate, boolean isCommercialResident) {
        //Add check if customer already exists - add to all other facilities

        if (!grid.isValidPosition(xCoordinate, yCoordinate)){
            throw new RuntimeException("Not a valid Grid location");
        }

        if (!grid.getItemsAt(xCoordinate, yCoordinate).isEmpty()){
            throw new RuntimeException("Object Already Exists at this Location");
        }
        if (validateMaxConnections()){
            if (validateMaxDistance(xCoordinate, yCoordinate)){
                Customer customer = substation.getPowerPlant().getPowerCompany().addCustomer(name, xCoordinate, yCoordinate, isCommercialResident, this);
                customers.put(customer.getAccountId(), customer);
                return customer;
            } else {
                throw new RuntimeException("Customer is too far from Transformer" + this.getMaxConnections());
            }
        } else {
            throw new RuntimeException("Transformer has reached connections limit:" + this.getMaxConnections());
        }
    }

    public Money getRecurringMaintenanceCost() {
        return recurringMaintenanceCost;
    }

    public void setRecurringMaintenanceCost(Money recurringMaintenanceCost) {
        this.recurringMaintenanceCost = recurringMaintenanceCost;
    }

    public HashMap<String, Customer> getCustomers() {
        return customers;
    }

    public Customer getCustomers(String id) {
        return customers.get(id);
    }

    public Substation getSubstation() {
        return substation;
    }
}