package edu.gatech.powergrid;

import java.util.Date;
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


    public void gopherDestroy(Date issueDate){
        List<Object> objectsNearby = grid.getItemsWithinDistance(xCoordinate,yCoordinate, PowerGridConfig.GOPHER_DAMAGE_PROXIMITY);

        for (Object objectNearby: objectsNearby){
            if (objectNearby.getClass() != Customer.class && objectNearby.getClass() != Gopher.class) {
                Random random = new Random();

                if (random.nextDouble() < (double) destroyFrequency /100){
                    Facility facility = (Facility) objectNearby;
                    facility.getPowerCompany().createMaintenanceIssue(severityLevel, facility, "Issue caused by gopher:" + this.getName(), issueDate);
                }
            }
        }
    }


    public void moveGopher(int xCoordinate, int yCoordinate, Date moveDate){
        if (!grid.isValidPosition(xCoordinate, yCoordinate)){
            throw new RuntimeException("Not a valid Grid location");
        }
        grid.removeItem(this, this.xCoordinate, this.yCoordinate);

        setxCoordinate(xCoordinate);
        setyCoordinate(yCoordinate);

        grid.placeItem(this, xCoordinate, yCoordinate);
        gopherDestroy(moveDate);
    }

    public void moveGopher(Date moveDate){
        Random random = new Random();

        grid.removeItem(this, this.xCoordinate, this.yCoordinate);

        setxCoordinate(random.nextInt(grid.getWidth()));
        setyCoordinate(random.nextInt(grid.getHeight()));

        grid.placeItem(this, this.xCoordinate, this.yCoordinate);
        gopherDestroy(moveDate);
    }

    public SeverityLevel getSeverityLevel() {
        return severityLevel;
    }
}