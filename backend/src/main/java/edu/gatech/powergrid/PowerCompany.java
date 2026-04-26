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

    private HashMap<String, Customer> customers;
    private HashMap<String, Employee>  employees;
    private HashMap<String, PowerPlant> powerPlants;
    private HashMap<String, MaintenanceIssue> maintenanceIssues;
    private HashMap<String, BillingCycle> billingCycles;
    private Money totalCosts;
    private Money revenue;
    private final AuditLog auditLog = AuditLog.getInstance();

    Grid grid = Grid.getInstance();

    // Constructor
    PowerCompany(String longName, String shortName, Money commercialRate, Money residentialRate) {
        this.longName = longName;
        this.shortName = shortName;
        this.commercialRate = commercialRate;
        this.residentialRate = residentialRate;

        this.customers = new HashMap<>();
        this.employees = new HashMap<>();
        this.powerPlants =new HashMap<>();
        this.maintenanceIssues = new HashMap<>();
        this.billingCycles = new HashMap<>();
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

    public PowerPlant buildPowerPlant(Money initialBuildingCost, int xCoordinate, int yCoordinate, Money powerProductionCost){

        if (!grid.getItemsAt(xCoordinate, yCoordinate).isEmpty()){
            auditLog.record("ERROR", "PowerPlant", null, "Cannot build power plant at occupied location (" + xCoordinate + ", " + yCoordinate + ")", shortName);
            throw new RuntimeException("Object Already Exists at this Location");
        }
        PowerPlant powerPlant = new PowerPlant(initialBuildingCost, xCoordinate, yCoordinate, powerProductionCost, this);

        this.powerPlants.put(powerPlant.getId(), powerPlant);
        grid.placeItem(powerPlant,xCoordinate, yCoordinate);
        auditLog.record("CREATE", "PowerPlant", powerPlant.getId(), "Built power plant at (" + xCoordinate + ", " + yCoordinate + ")", this.shortName);
        return powerPlant;

    }

    public boolean hireEmployee(Employee employee, Date startDate){
        if (employee.getPowerCompany() != null){
            auditLog.record("ERROR", "Employee", employee.getId(), "Cannot hire employee because they already work for another company", shortName);
            throw new RuntimeException("Employee is already hired at another Company");
        }

        employees.put(employee.getId(), employee);
        employee.setStartDate(startDate);
        employee.setPowerCompany(this);
        auditLog.record(
                "HIRE Employee", "Employee", employee.getId(), "Hired employee " + employee.getName() + " at " + this.shortName + " on " + startDate, this.shortName);
        return true;
    }

    public boolean fireEmployee(Employee employee){

        if (employee.getPowerCompany() == null || !employee.getPowerCompany().getShortName().equalsIgnoreCase(this.shortName)) {
            auditLog.record("ERROR", "Employee", employee.getId(), "Cannot fire employee because they do not work for this company", shortName);
            throw new RuntimeException("Employee does not work for this company");
        }

        employee.setStartDate(null);
        employee.setPowerCompany(null);
        employees.remove(employee.getId());
        auditLog.record("FIRE Employee", "Employee", employee.getId(), "Fired employee " + employee.getName() + " from " + this.shortName, this.shortName);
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

    protected Customer addCustomer(String name, int xCoordinate, int yCoordinate, boolean isCommercialResident, Transformer transformer, int powerUsagePerDay){
        //check for exitsing customer
        Customer customer = new Customer(name, xCoordinate, yCoordinate, isCommercialResident, transformer, powerUsagePerDay);
        customers.put(customer.getAccountId(), customer);
        grid.placeItem(customer,xCoordinate, yCoordinate);
        auditLog.record("CREATE", "Customer", customer.getAccountId(), "Added customer " + customer.getName() + " at (" + xCoordinate + ", " + yCoordinate + ") with daily power usage " + powerUsagePerDay, this.shortName);
        return customer;
    }

    public List<Customer> getCustomers(){
        return new ArrayList<>(customers.values());
    }

    public void calculateRevenue(){
        Money amountPaid = Money.of(0, "USD");

        for (BillingCycle billingCycle: this.getBillingCycles()){
            for (CustomerBill bill: billingCycle.getCustomerBills()){
                amountPaid = amountPaid.add(bill.getAmountDue());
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
            combinedMaintenanceCosts = combinedMaintenanceCosts.add(transformer.getRecurringMaintenanceCost());
        }

        for (MaintenanceIssue maintenanceIssue : maintenanceIssues.values()){
            if (maintenanceIssue.isIssueResolved()) {
                combinedEmployeeCosts = combinedEmployeeCosts.add(maintenanceIssue.getAmountDue());
            }
        }

        this.totalCosts = combinedInitialBuildCosts.add(combinedPowerProductionCosts).add(combinedMaintenanceCosts).add(combinedEmployeeCosts);
    }

    public MaintenanceIssue createMaintenanceIssue(SeverityLevel severityLevel, Facility facility, String description, Date issueDate) {
        MaintenanceIssue maintenanceIssue = new MaintenanceIssue(severityLevel, facility, description, issueDate);
        this.maintenanceIssues.put(maintenanceIssue.getId(), maintenanceIssue);
        auditLog.record("CREATE", "MaintenanceIssue", maintenanceIssue.getId(), "Created maintenance issue for facility " + facility.getId() + " with severity " + severityLevel + ": " + description, this.shortName
        );
        return maintenanceIssue;
    }

    public BillingCycle createBillingCycle(Date startDate, Date endDate) {

        if (startDate == null || endDate == null) {
            auditLog.record("ERROR", "BillingCycle", null, "Cannot create billing cycle because start or end date is missing", shortName);
            throw new RuntimeException("Billing cycle start and end dates are required");
        }

        if (!startDate.before(endDate)) {
            auditLog.record("ERROR", "BillingCycle", null, "Cannot create billing cycle because start date is not before end date", shortName);
            throw new RuntimeException("Billing cycle start date must be before end date");
        }

        validateNoUnresolvedMaintenanceIssues(endDate);

        for (BillingCycle existingBillingCycle : billingCycles.values()) {
            if (startDate.equals(existingBillingCycle.getStartDate())) {
                auditLog.record("ERROR", "BillingCycle", null, "Cannot create billing cycle because start date already exists", shortName);
                throw new RuntimeException("A BillingCycle with this start date already exists");
            }
            if (endDate.equals(existingBillingCycle.getEndDate())) {
                auditLog.record("ERROR", "BillingCycle", null, "Cannot create billing cycle because end date already exists", shortName);
                throw new RuntimeException("A BillingCycle with this end date already exists");
            }
            boolean overlaps = startDate.before(existingBillingCycle.getEndDate()) && endDate.after(existingBillingCycle.getStartDate());

            if (overlaps) {
                auditLog.record("ERROR", "BillingCycle", null, "Cannot create billing cycle because it overlaps an existing cycle", shortName);
                throw new RuntimeException("Billing cycle overlaps an existing billing cycle");
            }
        }

        BillingCycle billingCycle = new BillingCycle(startDate, endDate, this);
        billingCycle.generateCustomerBills(this.getCustomers());

        for (PowerPlant powerPlant : getPowerPlants()) {
            powerPlant.calculateTotalPowerGeneratedPerBillingCycle(billingCycle);
        }

        this.billingCycles.put(billingCycle.getId(), billingCycle);
        this.calculateRevenue();

        return billingCycle;
    }

    private void validateNoUnresolvedMaintenanceIssues(Date billingCycleEndDate) {
        for (MaintenanceIssue issue : maintenanceIssues.values()) {
            if (!issue.isIssueResolved() && issue.getIssueDate().before(billingCycleEndDate)) {
                auditLog.record("ERROR", "BillingCycle", null, "Cannot create billing cycle because unresolved maintenance issue exists: " + issue.getId(), shortName);
                throw new RuntimeException("Cannot create billing cycle because unresolved maintenance issue exists: " + issue.getId()
                );
            }
        }
    }

}




