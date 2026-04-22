package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.HashMap;
import java.util.List;

public class PowerCompany {

//    // NOTE: autowired is a special annotation provided by the spring framework
//    // for enable dependency injection
//    @Autowired
//    private RandomNumberRepository repository;

    private String longName;
    private String shortName;
    private HashMap<Integer, Money> standardRate = new HashMap<Integer, Money> ();

    private HashMap<String, Customer> customers = new HashMap<String, Customer>(); //may not need
    private HashMap<String, Employee>  employees = new HashMap<String, Employee>(); //may not need
    private HashMap<String, PowerPlant> powerPlants =new HashMap<String, PowerPlant>();
    private HashMap<String, Substation> substations = new HashMap<String, Substation>(); //prob done need
    private HashMap<String, Transformer> transformers= new HashMap<String, Transformer>(); //prob done need
    private HashMap<String, List<MaintenanceIssue>> maintenanceIssues = new HashMap<String, List<MaintenanceIssue>>();
    private HashMap<String, BillingCycle> billingCycles = new HashMap<String, BillingCycle>();
    private int totalPowerProduction;
    private Money totalCosts;
    private Money revenue;


    // Constructor
    PowerCompany(String longName, String shortName) {
        this.longName = longName;
        this.shortName = shortName;
    }

    public String getLongName() {
        return longName;
    }

    public String getShortName() {
        return shortName;
    }

    public void setShortName(String shortName) {
        this.shortName = shortName;
    }

    public void setLongName(String longName) {
        this.longName = longName;
    }

    public Money getRevenue() {
        return revenue;
    }

    public Money getTotalCosts() {
        return totalCosts;
    }

    public Money getStandardRate(boolean isCommercial) {
        if (isCommercial){
            return standardRate.get(1);
        } else {
            return standardRate.get(0);
        }
    }

    public void updateStandardRate(boolean isCommercial, Money updatedRate) {
        if (isCommercial){
            standardRate.put(1, updatedRate);
        } else {
            standardRate.put(0, updatedRate);
        };
    }

    public int getTotalPowerProduction() {
        return totalPowerProduction;
    }

    public void calculateRevenue(){
        this.revenue = Money.of(0, "USD");
    }

    public void calculateTotalPowerProduction(){
        this.totalPowerProduction = 0;
    }

    public void calculateTotalCost(){
        this.totalCosts = Money.of(0, "USD");
    }
}
