package edu.gatech.powergrid;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.javamoney.moneta.Money;

import java.util.HashMap;

public class Transformer extends Facility {

    private Money recurringMaintenanceCost;
    private HashMap<String, Customer> customers;
    private final Substation substation;
    private final AuditLog auditLog = AuditLog.getInstance();

    public Transformer(Money initialBuildingCost, int xCoordinate, int yCoordinate, Money recurringMaintenanceCost, Substation substation) {
        super(initialBuildingCost, xCoordinate, yCoordinate);
        this.recurringMaintenanceCost = recurringMaintenanceCost;
        this.substation = substation;
        this.customers = new HashMap<>();
    }

    @Override
    @JsonIgnore
    public PowerCompany getPowerCompany() {
        return this.getSubstation().getPowerCompany();
    }

    @Override
    public boolean validateMaxDistance(int connectionXCoordinate, int connectionYCoordinate){
        double distance = Math.sqrt(Math.pow(connectionXCoordinate - this.xCoordinate, 2) + Math.pow(connectionYCoordinate - this.yCoordinate, 2));
        return !(distance > PowerGridConfig.MAX_TRAN_TO_CUST_DISTANCE);
    }


    @Override
    boolean validateMaxConnections() {
        return customers.size() < PowerGridConfig.MAX_TRANSFORMER_CONNECTIONS;
    }

    public Customer addCustomer(String name, int xCoordinate, int yCoordinate, boolean isCommercialResident, int powerUsagePerday) {
        //Add check if customer already exists - add to all other facilities

        if (!grid.isValidPosition(xCoordinate, yCoordinate)){
            auditLog.record("ERROR", "Customer", null, "Cannot add customer at invalid location (" + xCoordinate + ", " + yCoordinate + ") for transformer " + id, getPowerCompany().getShortName());
            throw new RuntimeException("Not a valid Grid location");
        }

        if (!grid.getItemsAt(xCoordinate, yCoordinate).isEmpty()){
            auditLog.record("ERROR", "Customer", null, "Cannot add customer at occupied location (" + xCoordinate + ", " + yCoordinate + ") for transformer " + id, getPowerCompany().getShortName());
            throw new RuntimeException("Object Already Exists at this Location");
        }
        if (validateMaxConnections()){
            if (validateMaxDistance(xCoordinate, yCoordinate)){
                Customer customer = substation.getPowerPlant().getPowerCompany().addCustomer(name, xCoordinate, yCoordinate, isCommercialResident, this,powerUsagePerday);
                customers.put(customer.getAccountId(), customer);
                return customer;
            } else {
                auditLog.record("ERROR", "Customer", null, "Cannot add customer because it is too far from transformer " + id, getPowerCompany().getShortName());
                throw new RuntimeException("Customer is too far from Transformer" +  PowerGridConfig.MAX_TRAN_TO_CUST_DISTANCE);
            }
        } else {
            auditLog.record("ERROR", "Customer", null, "Cannot add customer because transformer " + id + " reached max connections", getPowerCompany().getShortName());
            throw new RuntimeException("Transformer has reached connections limit:" + PowerGridConfig.MAX_TRANSFORMER_CONNECTIONS);
        }
    }

    public Money getRecurringMaintenanceCost() {
        return recurringMaintenanceCost;
    }

    public void setRecurringMaintenanceCost(Money recurringMaintenanceCost) {
        this.recurringMaintenanceCost = recurringMaintenanceCost;
    }

    @JsonIgnore
    public HashMap<String, Customer> getCustomers() {
        return customers;
    }

    public Customer getCustomers(String id) {
        return customers.get(id);
    }

    @JsonIgnore
    public Substation getSubstation() {
        return substation;
    }

    /**
     * Exposed for REST JSON so clients can tie this transformer to a substation
     * without serializing {@link #getSubstation()}.
     */
    public String getSubstationId() {
        return substation.getId();
    }
}
