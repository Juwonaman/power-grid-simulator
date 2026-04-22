package edu.gatech.powergrid;

import java.util.HashMap;
import org.javamoney.moneta.Money;


public class Substation extends Facility {

    private Money recurringMaintenanceCost;
    private HashMap<String, Transformer> transformers;

    public Substation(Money initialBuildingCost, int xCoordinate, int yCoordinate, int maxDistance, int maxConnections, Money recurringMaintenanceCost) {
        super(initialBuildingCost, xCoordinate, yCoordinate, maxDistance, maxConnections);
        this.recurringMaintenanceCost = recurringMaintenanceCost;
    }

    @Override
    boolean validateMaxConnections() {
        return transformers.size() <= this.maxConnections;
    }

    boolean addNewConnection(Transformer transformer) {
        if (validateMaxConnections() && validateMaxDistance(transformer.xCoordinate, transformer.yCoordinate)){
            this.transformers.put(transformer.id, transformer);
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