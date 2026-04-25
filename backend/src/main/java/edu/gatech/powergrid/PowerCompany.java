package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.List;

public class PowerCompany {

    private String longName;
    private String shortName;
    private final Money commercialRate;
    private final Money residentialRate;

    private HashMap<String, Customer> customers = new HashMap<>();
    private HashMap<String, Employee>  employees = new HashMap<>();
    private HashMap<String, PowerPlant> powerPlants =new HashMap<>();
    private HashMap<String, MaintenanceIssue> maintenanceIssues = new HashMap<>();
    private HashMap<String, BillingCycle> billingCycles = new HashMap<>();
    private int totalPowerProduction;
    private Money totalCosts;
    private Money revenue;

    Grid grid = Grid.getInstance();

    // Constructor
    PowerCompany(String longName, String shortName, Money commercialRate, Money residentialRate) {
        this.longName = longName;
        this.shortName = shortName;
        this.commercialRate = commercialRate;
        this.residentialRate = residentialRate;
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
            return commercialRate;
        } else {
            return residentialRate;
        }
    }

    //Did we say we cant update this?
//    public void updateStandardRate(boolean isCommercial, Money updatedRate) {
//        if (isCommercial){
//            commercialRate = updatedRate;
//        } else {
//            residentialRate = updatedRate;
//        };
//    }

    public List<BillingCycle> getBillingCycles() {
        return new ArrayList<>(billingCycles.values());
    }

    public int getTotalPowerProduction() {
        return totalPowerProduction;
    }

    public PowerPlant buildPowerPlant(Money initialBuildingCost, int xCoordinate, int yCoordinate, int maxDistance, int maxConnections,
                                      Money powerProductionCost){

        if (!grid.getItemsAt(xCoordinate, yCoordinate).isEmpty()){
            throw new RuntimeException("Object Already Exists at this Location");
        }
        PowerPlant powerPlant = new PowerPlant(initialBuildingCost, xCoordinate, yCoordinate, maxDistance, maxConnections,
        powerProductionCost, this);

        this.powerPlants.put(powerPlant.getId(), powerPlant);
        grid.placeItem(powerPlant,xCoordinate, yCoordinate);
        return powerPlant;

    }

    public boolean hireEmployee(Employee employee){
        employees.put(employee.getId(), employee);
        return true;
    }

    public boolean fireEmployee(Employee employee){
        employees.remove(employee.getId());
        return true;
    }

    public List<PowerPlant> getPowerPlants(){
        return new ArrayList<>(powerPlants.values());
    }

    public List<Substation> getSubstations(){
        List<Substation> substations = new ArrayList<>();
        for (PowerPlant powerPlant : this.getPowerPlants()){
            substations.addAll(powerPlant.getSubstations());
        }
        return substations;
    }

    public List<Transformer> getTransformers(){
        List<Transformer> transformers = new ArrayList<>();
        for (Substation substation : this.getSubstations()){
            transformers.addAll(substation.getTransformers());
        }
        return transformers;
    }

    public Customer addCustomer(String name, int xCoordinate, int yCoordinate, boolean isCommercialResident, Transformer transformer){
        //check for exitsing customer

        if (!grid.getItemsAt(xCoordinate, yCoordinate).isEmpty()){
            throw new RuntimeException("Object Already Exists at this Location");
        }

        Customer customer = new Customer(name, xCoordinate, yCoordinate, isCommercialResident, transformer);
        customers.put(customer.getAccountId(), customer);
        grid.placeItem(customer,xCoordinate, yCoordinate);
        return customer;
    }

    public List<Customer> getCustomers(){
        return new ArrayList<>(customers.values());
    }

    public BillingCycle startBillingCycle(Date startDate, Date endDate){
        BillingCycle billingCycle = new BillingCycle(startDate, endDate, this);
        billingCycles.put(billingCycle.getId(), billingCycle);

        billingCycle.generateCustomerBills(this.getCustomers());

        return billingCycle;
    }

    public void calculateRevenue(){
        Money amountPaid = Money.of(0, "USD");

        for (BillingCycle billingCycle: this.getBillingCycles()){
            for (CustomerBill bill: billingCycle.getCustomerBills()){
                amountPaid.add(bill.getAmountDue());
            }
        }
        this.revenue = amountPaid.subtract(this.getTotalCosts());
    }


    public void calculateTotalCost(){
        Money combinedInitialBuildCosts = Money.of(0, "USD");
        Money combinedPowerProductionCosts = Money.of(0, "USD");
        Money combinedMaintenanceCosts = Money.of(0, "USD");
        Money combinedEmployeeCosts = Money.of(0, "USD");

        for (PowerPlant powerPlant : this.getPowerPlants()){
            combinedInitialBuildCosts.add(powerPlant.getInitialBuildingCost());
            combinedPowerProductionCosts.add(powerPlant.getPowerProductionCost());
        }
        for (Substation substation : this.getSubstations()){
            combinedInitialBuildCosts.add(substation.getInitialBuildingCost());
            combinedMaintenanceCosts.add(substation.getRecurringMaintenanceCost());
        }
        for (Transformer transformer : this.getTransformers()){
            combinedInitialBuildCosts.add(transformer.getInitialBuildingCost());
            combinedMaintenanceCosts.add(transformer.getRecurringMaintenanceCost());
        }

        for (MaintenanceIssue maintenanceIssue : maintenanceIssues.values()){
            combinedEmployeeCosts.add(maintenanceIssue.getAmountDue());
        }

        this.totalCosts = combinedInitialBuildCosts.add(combinedPowerProductionCosts).add(combinedMaintenanceCosts);
    }

}




