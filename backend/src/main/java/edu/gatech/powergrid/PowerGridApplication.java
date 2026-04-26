package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.List;


public class PowerGridApplication {

    private HashMap<String, PowerCompany> powerCompanies = new HashMap<>();
    private HashMap<String, Employee> employees = new HashMap<>();
    private HashMap<String, Gopher> gophers = new HashMap<>();
    private final AuditLog auditLog = AuditLog.getInstance();

    public HashMap<String, PowerCompany> getPowerCompanies() {
        return powerCompanies;
    }

    public PowerCompany getPowerCompanies(String shortName) {
        return powerCompanies.get(shortName);
    }

    public List<Gopher> getGophers() {
        return new ArrayList<>(gophers.values());
    }

    public Gopher getGophers(String name) {
        return gophers.get(name);
    }

    public Employee getEmployees(String id) {
        return employees.get(id);
    }

    public HashMap<String, Employee> getEmployees() {
        return employees;
    }

    public PowerCompany createPowerCompany(String longName, String shortName, Money commercialRate, Money residentialRate){

        for(PowerCompany powerCompany : powerCompanies.values()){
            String existingName = powerCompany.getShortName();
            if (existingName.equalsIgnoreCase(shortName)){
                auditLog.record("ERROR", "PowerCompany", shortName, "Power company short name already exists: " + shortName, shortName);
                throw new RuntimeException("PowerCompany Name already exists:" + shortName);
            }
        }

        PowerCompany powerCompany = new PowerCompany(longName, shortName, commercialRate, residentialRate);
        powerCompanies.put(powerCompany.getShortName(), powerCompany);
        auditLog.record("CREATE", "PowerCompany", powerCompany.getShortName(), "Created power company " + powerCompany.getLongName() + " with short name " + powerCompany.getShortName(), powerCompany.getShortName()
        );
        return powerCompany;
    }

    public Employee createEmployee(String name, Money hourlyRate){
        //Add error check if everything is the same as existing
        Employee employee = new Employee(name, hourlyRate);
        employees.put(employee.getId(), employee);
        auditLog.record("CREATE", "Employee", employee.getId(), "Created employee " + employee.getName() + " with hourly rate " + hourlyRate, null
        );
        return  employee;
    }

    public Gopher createGopher(String name, int xCoordinate, int yCoordinate, int destroyFrequency, SeverityLevel severityLevel, Date creationDate){

        Grid grid = Grid.getInstance();

        if (!grid.isValidPosition(xCoordinate, yCoordinate)){
            auditLog.record("ERROR", "Gopher", name, "Invalid grid location for gopher creation at (" + xCoordinate + ", " + yCoordinate + ")", null);
            throw new RuntimeException("Not a valid Grid location");
        }

        if (!grid.getItemsAt(xCoordinate, yCoordinate).isEmpty()){
            auditLog.record("ERROR", "Gopher", name, "Location occupied for gopher creation at (" + xCoordinate + ", " + yCoordinate + ")", null);
            throw new RuntimeException("Object Already Exists at this Location");
        }

        Gopher gopher =  new Gopher(name, xCoordinate,yCoordinate, destroyFrequency, severityLevel);
        gophers.put(gopher.getName(), gopher);
        grid.placeItem(gopher,xCoordinate, yCoordinate);

        gopher.gopherDestroy(creationDate);
        auditLog.record("CREATE", "Gopher", gopher.getName(), "Created gopher " + gopher.getName() + " at (" + xCoordinate + ", " + yCoordinate + ") with severity " + severityLevel, null
        );

        return gopher;
    }

    public MaintenanceIssue simulateMaintenanceIssue(Facility facility, SeverityLevel severityLevel, String description, Date issueDate){
        return facility.getPowerCompany().createMaintenanceIssue(severityLevel, facility, description, issueDate);
    }
    public Gopher removeGopher(String name) {
        Gopher removed = gophers.remove(name);
        if (removed == null) {
            auditLog.record("ERROR", "Gopher", name, "Cannot remove gopher because it does not exist", null);
            return null;
        }

        Grid.getInstance().removeItem(removed, removed.getxCoordinate(), removed.getyCoordinate());
        auditLog.record("DELETE", "Gopher", removed.getName(), "Removed gopher " + removed.getName(), null);
        return removed;
    }

    public void resetSimulationState(int width, int height) {
        Grid.resetInstance(width, height);
        auditLog.clear();
        this.powerCompanies = new HashMap<>();
        this.employees = new HashMap<>();
        this.gophers = new HashMap<>();
    }

}
