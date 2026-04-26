package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Random;

public class PowerGridApplication {

    private HashMap<String, PowerCompany> powerCompanies = new HashMap<>();
    private HashMap<String, Employee> employees = new HashMap<>();
    private HashMap<String, Gopher> gophers = new HashMap<>();

    public HashMap<String, PowerCompany> getPowerCompanies() {
        return powerCompanies;
    }

    public PowerCompany getPowerCompanies(String longName) {
        return powerCompanies.get(longName);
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
                throw new RuntimeException("PowerCompany Name already exists:" + shortName);
            }
        }

        PowerCompany powerCompany = new PowerCompany(longName, shortName, commercialRate, residentialRate);
        powerCompanies.put(powerCompany.getLongName(), powerCompany);
        return powerCompany;
    }

    public Employee createEmployee(String name, Date startDate, Money hourlyRate){
        //Add error check if everything is the same as existing
        Employee employee = new Employee(name, startDate, hourlyRate);
        employees.put(employee.getId(), employee);
        return  employee;
    }

    public Gopher createGopher(String name,
                               int xCoordinate,
                               int yCoordinate,
                               int destroyFrequency,
                               SeverityLevel severityLevel){

        Grid grid = Grid.getInstance();

        if (grid.isValidPosition(xCoordinate, yCoordinate)){
            throw new RuntimeException("Not a valid Grid location");
        }

        if (!grid.getItemsAt(xCoordinate, yCoordinate).isEmpty()){
            throw new RuntimeException("Object Already Exists at this Location");
        }

        Gopher gopher =  new Gopher(name, xCoordinate,yCoordinate, destroyFrequency, severityLevel);
        gophers.put(gopher.getName(), gopher);
        grid.placeItem(gophers,xCoordinate, yCoordinate);

        return gopher;
    }

    public void startSimulation(int width, int height){
        Grid grid = Grid.getInstance(width, height);
    }

    public void reStartSimulation(int width, int height){
        Grid grid = Grid.getInstance(width, height);

        this.powerCompanies = new HashMap<>();
        this.employees = new HashMap<>();
        this.gophers = new HashMap<>();
    }

    public MaintenanceIssue simulateMaintenanceIssue(Facility facility, SeverityLevel severityLevel, String description){
        return facility.getPowerCompany().createMaintenanceIssue(severityLevel, facility, description);
    }

}
