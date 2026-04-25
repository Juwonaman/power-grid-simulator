package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

public class PowerPlant extends Facility {

    private Money powerProductionCost; //The recurring power generation costs for the power plants will depend on the amount of power produced and applied each billing cycle.
    private HashMap<Integer, Integer> powerGeneratedPerCycle;
    private HashMap<String, Substation> substations;
    private final PowerCompany powerCompany;

    public PowerPlant(Money initialBuildingCost, int xCoordinate, int yCoordinate, int maxDistance, int maxConnections,
                      Money powerProductionCost, PowerCompany powerCompany) {
        super(initialBuildingCost, xCoordinate, yCoordinate, maxDistance, maxConnections);
        this.powerProductionCost = powerProductionCost;
        this.powerCompany = powerCompany;
    }

    public Money getPowerProductionCost() {
        return powerProductionCost;
    }

    public void setPowerProductionCost(Money powerProductionCost) {
        this.powerProductionCost = powerProductionCost;
    }

    @Override
    boolean validateMaxConnections() {
        return substations.size() <= this.maxConnections;
    }


    public Substation buildSubstation(Money initialBuildingCost,
                                          int xCoordinate,
                                          int yCoordinate,
                                          int maxDistance,
                                          int maxConnections,
                                          Money recurringMaintenanceCost){

        if (!grid.getItemsAt(xCoordinate, yCoordinate).isEmpty()){
            throw new RuntimeException("Object Already Exists at this Location");
        }
        if (validateMaxConnections()){
            if (validateMaxDistance(xCoordinate, yCoordinate)){
                Substation substation = new Substation(initialBuildingCost, xCoordinate, yCoordinate, maxDistance, maxConnections, recurringMaintenanceCost, this);
                substations.put(substation.id, substation);
                grid.placeItem(substation,xCoordinate, yCoordinate);
                return substation;
        } else {
                throw new RuntimeException("Substation is too far from PowerPlant" + this.getMaxConnections());
            }
        } else {
            throw new RuntimeException("PowerPlant has reached connections limit:" + this.getMaxConnections());
        }
    }

    public List<Substation> getSubstations() {
        return new ArrayList<>(substations.values());
    }

    public Substation getSubstations(String id) {
        return substations.get(id);
    }

    public PowerCompany getPowerCompany() {
        return powerCompany;
    }
}