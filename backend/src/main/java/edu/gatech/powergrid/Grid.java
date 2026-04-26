package edu.gatech.powergrid;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Grid {

    private static Grid instance;

    private int width;
    private int height;

    private Map<String, List<Object>> itemsByLocation;

    private Grid(int width, int height) {
        this.width = width;
        this.height = height;
        this.itemsByLocation = new HashMap<>();
    }

    public static Grid getInstance() {
        if (instance == null) {
            instance = new Grid(100, 100); // default grid size
        }
        return instance;
    }

    public static Grid resetInstance(int width, int height) {
        instance = new Grid(width, height);
        AuditLog.getInstance().record("RESET", "Grid", null, "Grid reset to " + width + "x" + height, null);
        return instance;
    }

    public void placeItem(Object item, int xCoordinate, int yCoordinate) {
        if (!isValidPosition(xCoordinate, yCoordinate)) {
            AuditLog.getInstance().record("ERROR", "Grid", null, "Cannot place item at invalid grid position (" + xCoordinate + ", " + yCoordinate + ")", null);
            throw new IllegalArgumentException(
                    "Invalid grid position: (" + xCoordinate + ", " + yCoordinate + ")"
            );
        }

        String locationKey = createLocationKey(xCoordinate, yCoordinate);

        if (!itemsByLocation.containsKey(locationKey)) {
            itemsByLocation.put(locationKey, new ArrayList<>());
        }

        itemsByLocation.get(locationKey).add(item);
    }

    public List<Object> getItemsAt(int xCoordinate, int yCoordinate) {
        if (!isValidPosition(xCoordinate, yCoordinate)) {
            AuditLog.getInstance().record("ERROR", "Grid", null, "Cannot fetch items at invalid grid position (" + xCoordinate + ", " + yCoordinate + ")", null);
            throw new IllegalArgumentException(
                    "Invalid grid position: (" + xCoordinate + ", " + yCoordinate + ")"
            );
        }

        String locationKey = createLocationKey(xCoordinate, yCoordinate);

        if (!itemsByLocation.containsKey(locationKey)) {
            return new ArrayList<>();
        }

        return new ArrayList<>(itemsByLocation.get(locationKey));
    }

    public void removeItem(Object item, int xCoordinate, int yCoordinate) {
        String locationKey = createLocationKey(xCoordinate, yCoordinate);

        if (!itemsByLocation.containsKey(locationKey)) {
            return;
        }

        itemsByLocation.get(locationKey).remove(item);

        if (itemsByLocation.get(locationKey).isEmpty()) {
            itemsByLocation.remove(locationKey);
        }
    }

    public boolean hasItemsAt(int xCoordinate, int yCoordinate) {
        String locationKey = createLocationKey(xCoordinate, yCoordinate);

        return itemsByLocation.containsKey(locationKey)
                && !itemsByLocation.get(locationKey).isEmpty();
    }

    public List<Object> getAllItems() {
        List<Object> allItems = new ArrayList<>();

        for (List<Object> itemsAtLocation : itemsByLocation.values()) {
            allItems.addAll(itemsAtLocation);
        }

        return allItems;
    }

    public double calculateDistance(
            int firstX,
            int firstY,
            int secondX,
            int secondY
    ) {
        int xDifference = firstX - secondX;
        int yDifference = firstY - secondY;

        return Math.sqrt((xDifference * xDifference) + (yDifference * yDifference));
    }

    public boolean isWithinDistance(
            int firstX,
            int firstY,
            int secondX,
            int secondY,
            int maxDistance
    ) {
        return calculateDistance(firstX, firstY, secondX, secondY) <= maxDistance;
    }

    public List<Object> getItemsWithinDistance(
            int xCoordinate,
            int yCoordinate,
            int maxDistance
    ) {
        if (!isValidPosition(xCoordinate, yCoordinate)) {
            AuditLog.getInstance().record("ERROR", "Grid", null, "Cannot fetch nearby items from invalid grid position (" + xCoordinate + ", " + yCoordinate + ")", null);
            throw new IllegalArgumentException(
                    "Invalid grid position: (" + xCoordinate + ", " + yCoordinate + ")"
            );
        }

        List<Object> nearbyItems = new ArrayList<>();

        for (Map.Entry<String, List<Object>> entry : itemsByLocation.entrySet()) {
            String locationKey = entry.getKey();

            String[] coordinates = locationKey.split(",");
            int itemXCoordinate = Integer.parseInt(coordinates[0]);
            int itemYCoordinate = Integer.parseInt(coordinates[1]);

            double distance = calculateDistance(
                    xCoordinate,
                    yCoordinate,
                    itemXCoordinate,
                    itemYCoordinate
            );

            if (distance <= maxDistance) {
                nearbyItems.addAll(entry.getValue());
            }
        }

        return nearbyItems;
    }

    public boolean isValidPosition(int xCoordinate, int yCoordinate) {
        return xCoordinate >= 0
                && xCoordinate < width
                && yCoordinate >= 0
                && yCoordinate < height;
    }

    private String createLocationKey(int xCoordinate, int yCoordinate) {
        return xCoordinate + "," + yCoordinate;
    }

    public int getWidth() {
        return width;
    }

    public int getHeight() {
        return height;
    }
}

