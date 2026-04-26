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

    public MaintenanceIssue getMaintenanceIssues(String id) {
        return maintenanceIssues.get(id);
    }

    public List<MaintenanceIssue> getMaintenanceIssues() {
        return new ArrayList<>(maintenanceIssues.values());
    }

    public Money getStandardRate(boolean isCommercial) {
        if (isCommercial){
            return commercialRate;
        } else {
            return residentialRate;
        }
    }

    public List<BillingCycle> getBillingCycles() {
        return new ArrayList<>(billingCycles.values());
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
        if (employee.getPowerCompany() != null){
            throw new RuntimeException("Employee is already hired at another Company");
        }

        employees.put(employee.getId(), employee);
        employee.setPowerCompany(this);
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

    protected Customer addCustomer(String name, int xCoordinate, int yCoordinate, boolean isCommercialResident, Transformer transformer){
        //check for exitsing customer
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

        calculateTotalCost();

        this.revenue = amountPaid.subtract(this.getTotalCosts());
    }

    public void calculateTotalCost(){
        Money combinedInitialBuildCosts = Money.of(0, "USD");
        Money combinedPowerProductionCosts = Money.of(0, "USD");
        Money combinedMaintenanceCosts = Money.of(0, "USD");
        Money combinedEmployeeCosts = Money.of(0, "USD");

        for (PowerPlant powerPlant : this.getPowerPlants()){
            combinedInitialBuildCosts = combinedInitialBuildCosts.add(powerPlant.getInitialBuildingCost());

            for(Double powerProduction : powerPlant.getTotalPowerGeneratedPerBillingCycle().values()){
                combinedPowerProductionCosts = combinedPowerProductionCosts.add(powerPlant.getPowerProductionCost().multiply(powerProduction));
            }
        }
        for (Substation substation : this.getSubstations()){
            combinedInitialBuildCosts = combinedInitialBuildCosts.add(substation.getInitialBuildingCost());
            combinedMaintenanceCosts = combinedMaintenanceCosts.add(substation.getRecurringMaintenanceCost());
        }
        for (Transformer transformer : this.getTransformers()){
            combinedInitialBuildCosts = combinedInitialBuildCosts.add(transformer.getInitialBuildingCost());
            combinedInitialBuildCosts = combinedMaintenanceCosts.add(transformer.getRecurringMaintenanceCost());
        }

        for (MaintenanceIssue maintenanceIssue : maintenanceIssues.values()){
            combinedEmployeeCosts = combinedEmployeeCosts.add(maintenanceIssue.getAmountDue());
        }

        this.totalCosts = combinedInitialBuildCosts.add(combinedPowerProductionCosts).add(combinedMaintenanceCosts).add(combinedEmployeeCosts);
    }

    public MaintenanceIssue createMaintenanceIssue(SeverityLevel severityLevel, Facility facility, String description){
        MaintenanceIssue maintenanceIssue = new MaintenanceIssue(severityLevel, facility,description);
        this.maintenanceIssues.put(maintenanceIssue.getId(), maintenanceIssue);
        return maintenanceIssue;
    }

    public BillingCycle createBillingCycle(Date startDate, Date endDate){

        for (BillingCycle existingBillingCycle: billingCycles.values()){
            if (startDate.equals(existingBillingCycle.getStartDate())){
                throw new RuntimeException("A BillingCycle with this start date already exists");
            }
            if (endDate.equals(existingBillingCycle.getEndDate())){
                throw new RuntimeException("A BillingCycle with this end date already exists");
            }
        }

        BillingCycle billingCycle = new BillingCycle(startDate, endDate, this);

        try{
//            List<MaintenanceIssue> maintenanceIssuesInBillingCycle = new ArrayList<>();
//            for (MaintenanceIssue maintenanceIssue : maintenanceIssues.values()){
//                if(maintenanceIssue.get)
//
//                maintenanceIssuesInBillingCycle.add(maintenanceIssue);
//            }

            billingCycle.generateCustomerBills(this.getCustomers());

            for (PowerPlant powerPlant : getPowerPlants()){
                powerPlant.calculateTotalPowerGeneratedPerBillingCycle(billingCycle, this.getMaintenanceIssues());
            }
            this.billingCycles.put(billingCycle.getId(), billingCycle);

        }  catch (Exception e) {
        System.out.println(e.getMessage());
    }
        this.calculateRevenue();
        return billingCycle;
    }

}




