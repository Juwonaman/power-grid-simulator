package edu.gatech.powergrid;


import org.javamoney.moneta.Money;

import java.util.HashMap;
import java.util.UUID;

public abstract class Facility {

    Grid grid = Grid.getInstance();

    protected final String id;
    protected Money initialBuildingCost;
    protected int xCoordinate;
    protected int yCoordinate;
    protected HashMap<String, MaintenanceIssue> maintenanceIssues;

    public Facility(Money initialBuildingCost, int xCoordinate, int yCoordinate) {
        this.id = UUID.randomUUID().toString();
        this.initialBuildingCost = initialBuildingCost;
        this.xCoordinate = xCoordinate;
        this.yCoordinate = yCoordinate;
        this.maintenanceIssues = new HashMap<>();
    }

    public abstract PowerCompany getPowerCompany();
    abstract boolean validateMaxConnections();
    abstract public boolean validateMaxDistance(int connectionXCoordinate, int connectionYCoordinate);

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



    public HashMap<String, MaintenanceIssue> getMaintenanceIssues() {
        return maintenanceIssues;
    }
}