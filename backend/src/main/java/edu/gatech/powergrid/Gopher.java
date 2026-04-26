package edu.gatech.powergrid;

import java.util.Date;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

public class Gopher {

    Grid grid = Grid.getInstance();
    private final AuditLog auditLog = AuditLog.getInstance();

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

        List<Facility> nearbyFacilities = objectsNearby.stream()
                .filter(objectNearby -> objectNearby instanceof Facility)
                .map(objectNearby -> (Facility) objectNearby)
                .collect(Collectors.toList());

        if (nearbyFacilities.isEmpty()){
            auditLog.record("GopherDestroy", "Gopher", this.getName(), "No Facilities Nearby to destroy.", null);
            return;
        }

        for (Facility facility: nearbyFacilities){
            Random random = new Random();
            if (random.nextDouble() < (double) destroyFrequency /100){
                facility.getPowerCompany().createMaintenanceIssue(severityLevel, facility, "Issue caused by gopher:" + this.getName(), issueDate);
                auditLog.record("GopherDestroy", "Gopher", this.getName(), "Gopher destroyed Facility" + facility.getClass() + " - " + facility.getId(), null);
            } else {
                auditLog.record("GopherDestroy", "Gopher", this.getName(), "Gopher did not destroy Facility" + facility.getClass() + " - " + facility.getId(), null);
            }
        }
    }


    public void moveGopher(int xCoordinate, int yCoordinate, Date moveDate){
        if (!grid.isValidPosition(xCoordinate, yCoordinate)){
            auditLog.record("ERROR", "Gopher", this.getName(), "Cannot move gopher to invalid location (" + xCoordinate + ", " + yCoordinate + ")", null);
            throw new RuntimeException("Not a valid Grid location");
        }
        grid.removeItem(this, this.xCoordinate, this.yCoordinate);

        setxCoordinate(xCoordinate);
        setyCoordinate(yCoordinate);

        grid.placeItem(this, xCoordinate, yCoordinate);
        auditLog.record("MOVE", "Gopher", this.getName(), "Moved gopher " + this.getName() + " to (" + xCoordinate + ", " + yCoordinate + ") on " + moveDate, null);
        gopherDestroy(moveDate);
    }

    public void moveGopher(Date moveDate){
        Random random = new Random();

        grid.removeItem(this, this.xCoordinate, this.yCoordinate);

        setxCoordinate(random.nextInt(grid.getWidth()));
        setyCoordinate(random.nextInt(grid.getHeight()));

        grid.placeItem(this, this.xCoordinate, this.yCoordinate);
        auditLog.record("MOVE", "Gopher", this.getName(), "Randomly moved gopher " + this.getName() + " on " + moveDate, null);
        gopherDestroy(moveDate);
    }

    public SeverityLevel getSeverityLevel() {
        return severityLevel;
    }
}
