package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.HashMap;

public class PowerPlant extends Facility {

    private Money powerProductionCost;
    private HashMap<Integer, Integer> powerGeneratedPerCycle;
    private HashMap<String, Substation> substations;

    public PowerPlant(Money initialBuildingCost, int xCoordinate, int yCoordinate, int maxDistance, int maxConnections,
                      Money powerProductionCost) {
        super(initialBuildingCost, xCoordinate, yCoordinate, maxDistance, maxConnections);
        this.powerProductionCost = powerProductionCost;
    }

    public Money getPowerProductionCost() {
        return powerProductionCost;
    }

    public void setPowerProductionCost(Money powerProductionCost) {
        this.powerProductionCost = powerProductionCost;
    }

    boolean addNewConnection(Substation substation) {
        if (validateMaxConnections() && validateMaxDistance(substation.xCoordinate, substation.yCoordinate)){
            substations.put(substation.id, substation);
            return true;
        }
        return false;
    }

    @Override
    boolean validateMaxConnections() {
        return substations.size() <= this.maxConnections;
    }
}