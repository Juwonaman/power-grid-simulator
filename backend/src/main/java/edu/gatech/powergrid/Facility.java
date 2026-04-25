package edu.gatech.powergrid;


import org.javamoney.moneta.Money;

import java.util.HashMap;
import java.util.Random;
import java.util.UUID;

abstract class Facility {

    Grid grid = Grid.getInstance();

    protected final String id;
    protected Money initialBuildingCost;
    protected int xCoordinate;
    protected int yCoordinate;
    protected HashMap<String, MaintenanceIssue> maintenanceIssues;
    protected int maxDistance;
    protected int maxConnections;

    public Facility(Money initialBuildingCost, int xCoordinate, int yCoordinate, int maxDistance, int maxConnections) {
        this.id = UUID.randomUUID().toString();
        this.initialBuildingCost = initialBuildingCost;
        this.xCoordinate = xCoordinate;
        this.yCoordinate = yCoordinate;
        this.maxDistance = maxDistance;
        this.maxConnections = maxConnections;
    }

    public String getId() {
        return id;
    }

    public Money getInitialBuildingCost() {
        return initialBuildingCost;
    }

    public int getxCoordinate() {
        return xCoordinate;
    }

    public int getyCoordinate() {
        return yCoordinate;
    }

    abstract boolean validateMaxConnections();

   public void submitMaintenanceRequest(Facility facility){
       MaintenanceIssue maintenanceIssue = new MaintenanceIssue(hourlyRequirement, materialsCost, this);
       this.maintenanceIssues.put(maintenanceIssue.getId(), maintenanceIssue);
   }

   public boolean validateMaxDistance(int connectionXCoordinate, int connectionYCoordinate){
       double distance = Math.sqrt(Math.pow(connectionXCoordinate - this.xCoordinate, 2) + Math.pow(connectionYCoordinate - this.yCoordinate, 2));
       return !(distance > this.maxDistance);
   }

    public HashMap<String, MaintenanceIssue> getMaintenanceIssues() {
        return maintenanceIssues;
    }

    public int getMaxDistance() {
        return maxDistance;
    }

    public int getMaxConnections() {
        return maxConnections;
    }
}