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
    private int totalPowerUsage;
    private List<CustomerBill> customerBills;


    public Customer(String name, int xCoordinate, int yCoordinate, boolean isCommercialResident) {
        this.name = name;
        this.accountId = UUID.randomUUID().toString();
        this.xCoordinate = xCoordinate;
        this.yCoordinate = yCoordinate;
        this.isCommercialResident = isCommercialResident;
    }

    public void calculatePowerUsage(){
        this.totalPowerUsage = 0;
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

    public int getTotalPowerUsage() {
        return totalPowerUsage;
    }
}