package edu.gatech.powergrid;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

import org.javamoney.moneta.Money;


public class Substation extends Facility {

    private Money recurringMaintenanceCost;
    private HashMap<String, Transformer> transformers;
    private final PowerPlant powerPlant;

    public Substation(Money initialBuildingCost, int xCoordinate, int yCoordinate, Money recurringMaintenanceCost, PowerPlant powerPlant) {
        super(initialBuildingCost, xCoordinate, yCoordinate);
        this.recurringMaintenanceCost = recurringMaintenanceCost;
        this.powerPlant = powerPlant;
        this.transformers = new HashMap<>();
    }

    @Override
    public PowerCompany getPowerCompany() {
        return this.powerPlant.getPowerCompany();
    }

    @Override
    boolean validateMaxConnections() {
        return transformers.size() < PowerGridConfig.MAX_SUBSTATION_CONNECTIONS;

    }

    @Override
    public boolean validateMaxDistance(int connectionXCoordinate, int connectionYCoordinate){
        double distance = Math.sqrt(Math.pow(connectionXCoordinate - this.xCoordinate, 2) + Math.pow(connectionYCoordinate - this.yCoordinate, 2));
        return !(distance > PowerGridConfig.MAX_SUB_TO_TRAN_DISTANCE);
    }


    public Transformer buildTransformer(Money initialBuildingCost, int xCoordinate, int yCoordinate, Money recurringMaintenanceCost){

        if (!grid.isValidPosition(xCoordinate, yCoordinate)){
            throw new RuntimeException("Not a valid Grid location");
        }

        if (!grid.getItemsAt(xCoordinate, yCoordinate).isEmpty()){
            throw new RuntimeException("Object Already Exists at this Location");
        }
        if (validateMaxConnections()){
            if (validateMaxDistance(xCoordinate, yCoordinate)){
                Transformer transformer = new Transformer(initialBuildingCost, xCoordinate, yCoordinate, recurringMaintenanceCost, this);
                transformers.put(transformer.getId(), transformer);
                grid.placeItem(transformer,xCoordinate, yCoordinate);
                return transformer;
            } else {
                throw new RuntimeException("Transformer is too far from Substation" + PowerGridConfig.MAX_SUB_TO_TRAN_DISTANCE);
            }
        } else {
            throw new RuntimeException("Substation has reached connections limit:" + PowerGridConfig.MAX_SUBSTATION_CONNECTIONS);
        }
    }

    public Money getRecurringMaintenanceCost() {
        return recurringMaintenanceCost;
    }

    public void setRecurringMaintenanceCost(Money recurringMaintenanceCost) {
        this.recurringMaintenanceCost = recurringMaintenanceCost;
    }

    public List<Transformer> getTransformers() {
        return new ArrayList<>(transformers.values());
    }

    public Transformer getTransformers(String id) {
        return transformers.get(id);
    }

    public PowerPlant getPowerPlant() {
        return powerPlant;
    }
}