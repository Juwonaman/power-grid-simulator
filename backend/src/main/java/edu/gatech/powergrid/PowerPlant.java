package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

public class PowerPlant extends Facility {

    private Money powerProductionCost;
    private HashMap<BillingCycle, Double> totalPowerGeneratedPerBillingCycle;
    private HashMap<String, Substation> substations;
    private final PowerCompany powerCompany;

    public PowerPlant(Money initialBuildingCost, int xCoordinate, int yCoordinate, int maxDistance, int maxConnections,
                      Money powerProductionCost, PowerCompany powerCompany) {
        super(initialBuildingCost, xCoordinate, yCoordinate, maxDistance, maxConnections);
        this.powerProductionCost = powerProductionCost;
        this.powerCompany = powerCompany;
        this.totalPowerGeneratedPerBillingCycle = new HashMap<>();
        this.substations = new HashMap<>();
    }

    public Money getPowerProductionCost() {
        return powerProductionCost;
    }

    public void setPowerProductionCost(Money powerProductionCost) {
        this.powerProductionCost = powerProductionCost;
    }

    @Override
    boolean validateMaxConnections() {
        return substations.size() < this.maxConnections;
    }


    public Substation buildSubstation(Money initialBuildingCost,
                                          int xCoordinate,
                                          int yCoordinate,
                                          int maxDistance,
                                          int maxConnections,
                                          Money recurringMaintenanceCost){

        if (!grid.isValidPosition(xCoordinate, yCoordinate)){
            throw new RuntimeException("Not a valid Grid location");
        }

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

    public HashMap<BillingCycle, Double> getTotalPowerGeneratedPerBillingCycle() {
        return totalPowerGeneratedPerBillingCycle;
    }

    public PowerCompany getPowerCompany() {
        return powerCompany;
    }

    public double calculateTotalPowerGeneratedPerBillingCycle(BillingCycle billingCycle, List<MaintenanceIssue> maintenanceIssues){
        double totalPowerGenerated = 0;

        for(CustomerBill bill : billingCycle.getCustomerBills()){
            if (bill.getCustomer().getTransformer().getSubstation().getPowerPlant() == this){
                totalPowerGenerated += bill.getCustomerPowerUsage();
            }
        }

        this.totalPowerGeneratedPerBillingCycle.put(billingCycle, totalPowerGenerated);
        return totalPowerGenerated;
    }
}