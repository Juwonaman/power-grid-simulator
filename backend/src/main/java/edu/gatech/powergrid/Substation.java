package edu.gatech.powergrid;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

import org.javamoney.moneta.Money;


public class Substation extends Facility {

    private Money recurringMaintenanceCost;
    private HashMap<String, Transformer> transformers;
    private final PowerPlant powerPlant;

    public Substation(Money initialBuildingCost, int xCoordinate, int yCoordinate, int maxDistance, int maxConnections, Money recurringMaintenanceCost, PowerPlant powerPlant) {
        super(initialBuildingCost, xCoordinate, yCoordinate, maxDistance, maxConnections);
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
        return transformers.size() < this.maxConnections;
    }

    public Transformer buildTransformer(Money initialBuildingCost,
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
                Transformer transformer = new Transformer(initialBuildingCost, xCoordinate, yCoordinate, maxDistance, maxConnections, recurringMaintenanceCost, this);
                transformers.put(transformer.getId(), transformer);
                grid.placeItem(transformer,xCoordinate, yCoordinate);
                return transformer;
            } else {
                throw new RuntimeException("Transformer is too far from Substation" + this.getMaxConnections());
            }
        } else {
            throw new RuntimeException("Substation has reached connections limit:" + this.getMaxConnections());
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