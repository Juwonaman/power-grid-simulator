package edu.gatech.powergrid;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.javamoney.moneta.Money;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

public class PowerPlant extends Facility {

    private Money powerProductionCost;
    private HashMap<BillingCycle, Double> totalPowerGeneratedPerBillingCycle;
    private HashMap<String, Substation> substations;
    private final PowerCompany powerCompany;
    private final AuditLog auditLog = AuditLog.getInstance();

    public PowerPlant(Money initialBuildingCost, int xCoordinate, int yCoordinate, Money powerProductionCost, PowerCompany powerCompany) {
        super(initialBuildingCost, xCoordinate, yCoordinate);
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
        return substations.size() < PowerGridConfig.MAX_POWERPLANT_CONNECTIONS;
    }

    @Override
    public boolean validateMaxDistance(int connectionXCoordinate, int connectionYCoordinate){
        double distance = Math.sqrt(Math.pow(connectionXCoordinate - this.xCoordinate, 2) + Math.pow(connectionYCoordinate - this.yCoordinate, 2));
        return !(distance > PowerGridConfig.MAX_POPL_TO_SUB_DISTANCE);
    }

    public Substation buildSubstation(Money initialBuildingCost, int xCoordinate, int yCoordinate, Money recurringMaintenanceCost){

        if (!grid.isValidPosition(xCoordinate, yCoordinate)){
            auditLog.record("ERROR", "Substation", null, "Cannot build substation at invalid location (" + xCoordinate + ", " + yCoordinate + ")", powerCompany.getShortName());
            throw new RuntimeException("Not a valid Grid location");
        }

        if (!grid.getItemsAt(xCoordinate, yCoordinate).isEmpty()){
            auditLog.record("ERROR", "Substation", null, "Cannot build substation at occupied location (" + xCoordinate + ", " + yCoordinate + ")", powerCompany.getShortName());
            throw new RuntimeException("Object Already Exists at this Location");
        }
        if (validateMaxConnections()){
            if (validateMaxDistance(xCoordinate, yCoordinate)){
                Substation substation = new Substation(initialBuildingCost, xCoordinate, yCoordinate, recurringMaintenanceCost, this);
                substations.put(substation.id, substation);
                grid.placeItem(substation,xCoordinate, yCoordinate);
                auditLog.record("CREATE", "Substation", substation.getId(), "Built substation at (" + xCoordinate + ", " + yCoordinate + ") for power plant " + id, powerCompany.getShortName()
                );
                return substation;
        } else {
                auditLog.record("ERROR", "Substation", null, "Cannot build substation because it is too far from power plant " + id, powerCompany.getShortName());
                throw new RuntimeException("Substation is too far from PowerPlant" + PowerGridConfig.MAX_POWERPLANT_CONNECTIONS);
            }
        } else {
            auditLog.record("ERROR", "Substation", null, "Cannot build substation because power plant " + id + " reached max connections", powerCompany.getShortName());
            throw new RuntimeException("PowerPlant has reached connections limit:" + PowerGridConfig.MAX_POPL_TO_SUB_DISTANCE);
        }
    }

    public List<Substation> getSubstations() {
        return new ArrayList<>(substations.values());
    }

    public Substation getSubstations(String id) {
        return substations.get(id);
    }

    @JsonIgnore
    public HashMap<BillingCycle, Double> getTotalPowerGeneratedPerBillingCycle() {
        return totalPowerGeneratedPerBillingCycle;
    }

    @Override
    @JsonIgnore
    public PowerCompany getPowerCompany() {
        return powerCompany;
    }

    public double calculateTotalPowerGeneratedPerBillingCycle(BillingCycle billingCycle){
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
