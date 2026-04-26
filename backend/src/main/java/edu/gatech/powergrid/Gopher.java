package edu.gatech.powergrid;

import java.util.List;
import java.util.Random;

public class Gopher {

    Grid grid = Grid.getInstance();

    private String name;
    private int xCoordinate;
    private int yCoordinate;
    private int destroyFrequency;
    private final SeverityLevel severityLevel;

    public Gopher(String name, int xCoordinate, int yCoordinate, int destroyFrequency, SeverityLevel severityLevel) {
        this.name = name;
        this.xCoordinate = xCoordinate;
        this.yCoordinate = yCoordinate;
        this.destroyFrequency = destroyFrequency;
        this.severityLevel = severityLevel;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getxCoordinate() {
        return xCoordinate;
    }

    private void setxCoordinate(int xCoordinate) {
        this.xCoordinate = xCoordinate;
    }

    public int getyCoordinate() {
        return yCoordinate;
    }

    private void setyCoordinate(int yCoordinate) {
        this.yCoordinate = yCoordinate;
    }

    public int getDestroyFrequency() {
        return destroyFrequency;
    }

    public void setDestroyFrequency(int destroyFrequency) {
        this.destroyFrequency = destroyFrequency;
    }


    public void gopherDestroy() {
    List<Object> objectsNearby = grid.getItemsWithinDistance(
            xCoordinate,
            yCoordinate,
            PowerGridConfig.GOPHER_DAMAGE_PROXIMITY
    );

    for (Object objectNearby : objectsNearby) {

        if (!(objectNearby instanceof Facility facility)) {
            continue;
        }

        Random random = new Random();

        if (random.nextDouble() < destroyFrequency) {
            facility.getPowerCompany().createMaintenanceIssue(
                    severityLevel,
                    facility,
                    "Issue caused by gopher: " + this.getName()
            );
        }
    }
    System.out.println("Gopher ran destroy at: " + xCoordinate + ", " + yCoordinate);
}


    public void moveGopher(int xCoordinate, int yCoordinate){
        if (!grid.isValidPosition(xCoordinate, yCoordinate)){
            throw new RuntimeException("Not a valid Grid location");
        }

        setxCoordinate(xCoordinate);
        setyCoordinate(yCoordinate);
        gopherDestroy();
    }

    public void moveGopher(){
        Random random = new Random();

        setxCoordinate(random.nextInt(grid.getWidth()));
        setyCoordinate(random.nextInt(grid.getHeight()));
    }

    public SeverityLevel getSeverityLevel() {
        return severityLevel;
    }
}