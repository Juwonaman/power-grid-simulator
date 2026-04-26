package edu.gatech.powergrid;

import java.util.HashMap;
import java.util.List;
import java.util.UUID;

public class Customer {

    private String name;
    private final String accountId;
    private int xCoordinate;
    private int yCoordinate;
    private final boolean isCommercialResident;
    private HashMap<String, Integer> powerUsageByCycle;
    private int powerUsagePerDay;
    private List<CustomerBill> customerBills;
    private final Transformer transformer;

    Grid grid = Grid.getInstance();

    public Customer(String name, int xCoordinate, int yCoordinate, boolean isCommercialResident, Transformer transformer, int powerUsagePerDay) {
        this.name = name;
        this.accountId = UUID.randomUUID().toString();
        this.xCoordinate = xCoordinate;
        this.yCoordinate = yCoordinate;
        this.isCommercialResident = isCommercialResident;
        this.transformer = transformer;
        this.powerUsagePerDay = powerUsagePerDay;
    }

    public void setPowerUsage(int powerUsage){
        this.powerUsagePerDay = powerUsage;
    }

    public int getPowerUsage(){
        return this.powerUsagePerDay;
    }

    public int getxCoordinate() {
        return xCoordinate;
    }

    public void setxCoordinate(int xCoordinate) {
        this.xCoordinate = xCoordinate;
    }

    public int getyCoordinate() {
        return yCoordinate;
    }

    public void setyCoordinate(int yCoordinate) {
        this.yCoordinate = yCoordinate;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAccountId() {
        return accountId;
    }

    public boolean isCommercialResident() {
        return isCommercialResident;
    }

    public int getPowerUsagePerDay() {
        return powerUsagePerDay;
    }

    public Transformer getTransformer() {
        return transformer;
    }

}