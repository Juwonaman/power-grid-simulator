package edu.gatech.powergrid;

import org.javamoney.moneta.Money;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Collection;
import java.util.Date;
import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class PowerGridController {

    private final PowerGridApplication app = new PowerGridApplication();
    private final AuditLog auditLog = AuditLog.getInstance();


    // -------------------------
    // Simulation
    // -------------------------

    @PostMapping("/simulation/start")
    public String startSimulation(@RequestBody StartSimulationRequest request) {
        applyPowerGridConfig(request);
        app.resetSimulationState(request.width(), request.height());
        auditLog.record("START", "Simulation", null, "Started simulation with grid size " + request.width() + "x" + request.height(), null);
        return "Simulation started";
    }

    @PostMapping("/simulation/restart")
    public String restartSimulation(@RequestBody StartSimulationRequest request) {
        applyPowerGridConfig(request);
        app.resetSimulationState(request.width(), request.height());
        auditLog.record("RESTART", "Simulation", null, "Restarted simulation with grid size " + request.width() + "x" + request.height(), null);
        return "Simulation restarted";
    }

    // -------------------------
    // Audit Log
    // -------------------------

    @GetMapping("/audit-log")
    public List<AuditLogEntry> getAuditLog() {
        return AuditLog.getInstance().getEntries();
    }

    @GetMapping("/power-companies/{shortName}/audit-log")
    public List<AuditLogEntry> getAuditLogForPowerCompany(@PathVariable String shortName) {
        getRequiredPowerCompany(shortName);
        return AuditLog.getInstance().getEntriesForPowerCompany(shortName);
    }

    // -------------------------
    // Power Companies
    // -------------------------

    @PostMapping("/power-companies")
    public PowerCompany createPowerCompany(@RequestBody CreatePowerCompanyRequest request) {
        PowerCompany company = app.createPowerCompany(request.longName(), request.shortName(), Money.of(request.commercialRate(), "USD"), Money.of(request.residentialRate(), "USD"));
        return company;
    }

    @GetMapping("/power-companies")
    public Collection<PowerCompany> getPowerCompanies() {
        return app.getPowerCompanies().values();
    }

    @GetMapping("/power-companies/{shortName}")
    public PowerCompany getPowerCompany(@PathVariable String shortName) {
        return getRequiredPowerCompany(shortName);
    }

    @GetMapping("/power-companies/{shortName}/financial-summary")
    public PowerCompany getFinancialSummary(@PathVariable String shortName) {
        PowerCompany company = getRequiredPowerCompany(shortName);
        company.calculateRevenue();
        return company;
    }

    // -------------------------
    // Employees
    // -------------------------

    @PostMapping("/employees")
    public Employee createEmployee(@RequestBody CreateEmployeeRequest request) {
        Employee employee = app.createEmployee(request.name(), Money.of(request.hourlyRate(), "USD"));
        return employee;
    }

    @GetMapping("/employees")
    public Collection<Employee> getEmployees() {
        return app.getEmployees().values();
    }

    @GetMapping("/employees/{employeeId}")
    public Employee getEmployee(@PathVariable String employeeId) {
        Employee employee = app.getEmployees(employeeId);

        if (employee == null) {
            throw new RuntimeException("Employee not found: " + employeeId);
        }

        return employee;
    }

    @PostMapping("/power-companies/{shortName}/employees/{employeeId}/hire")
    public String hireEmployee(@PathVariable String shortName, @PathVariable String employeeId, @RequestParam String hiringDate) {
        PowerCompany company = getRequiredPowerCompany(shortName);
        Employee employee = getRequiredEmployee(employeeId);

        company.hireEmployee(employee, toDate(hiringDate));


        return "Employee hired";
    }

    @PostMapping("/power-companies/{shortName}/employees/{employeeId}/fire")
    public String fireEmployee(@PathVariable String shortName, @PathVariable String employeeId) {
        PowerCompany company = getRequiredPowerCompany(shortName);
        Employee employee = getRequiredEmployee(employeeId);
        String employeeName = employee.getName();

        company.fireEmployee(employee);


        return "Employee fired";
    }

    // -------------------------
    // Power Plants
    // -------------------------

    @PostMapping("/power-companies/{shortName}/power-plants")
    public PowerPlant buildPowerPlant(@PathVariable String shortName, @RequestBody BuildPowerPlantRequest request) {
        PowerCompany company = getRequiredPowerCompany(shortName);
        PowerPlant powerPlant = company.buildPowerPlant(Money.of(request.initialBuildingCost(), "USD"), request.xCoordinate(), request.yCoordinate(), Money.of(request.powerProductionCost(), "USD"));


        return powerPlant;
    }

    @GetMapping("/power-companies/{shortName}/power-plants")
    public List<PowerPlant> getPowerPlants(@PathVariable String shortName) {
        PowerCompany company = getRequiredPowerCompany(shortName);
        return company.getPowerPlants();
    }

    @GetMapping("/power-companies/{shortName}/power-plants/{powerPlantId}")
    public PowerPlant getPowerPlant(@PathVariable String shortName, @PathVariable String powerPlantId) {
        return getRequiredPowerPlant(shortName, powerPlantId);
    }

    // -------------------------
    // Substations
    // -------------------------

    @PostMapping("/power-companies/{shortName}/power-plants/{powerPlantId}/substations")
    public Substation buildSubstation(@PathVariable String shortName, @PathVariable String powerPlantId, @RequestBody BuildSubstationRequest request) {
        PowerPlant powerPlant = getRequiredPowerPlant(shortName, powerPlantId);
        Substation substation = powerPlant.buildSubstation(Money.of(request.initialBuildingCost(), "USD"), request.xCoordinate(), request.yCoordinate(), Money.of(request.recurringMaintenanceCost(), "USD"));


        return substation;
    }

    @GetMapping("/power-companies/{shortName}/substations")
    public List<Substation> getSubstations(@PathVariable String shortName) {
        PowerCompany company = getRequiredPowerCompany(shortName);
        return company.getSubstations();
    }

    @GetMapping("/power-companies/{shortName}/power-plants/{powerPlantId}/substations/{substationId}")
    public Substation getSubstation(@PathVariable String shortName, @PathVariable String powerPlantId, @PathVariable String substationId) {
        return getRequiredSubstation(shortName, powerPlantId, substationId);
    }

    // -------------------------
    // Transformers
    // -------------------------

    @PostMapping("/power-companies/{shortName}/power-plants/{powerPlantId}/substations/{substationId}/transformers")
    public Transformer buildTransformer(@PathVariable String shortName, @PathVariable String powerPlantId, @PathVariable String substationId, @RequestBody BuildTransformerRequest request) {
        Substation substation = getRequiredSubstation(shortName, powerPlantId, substationId);
        Transformer transformer = substation.buildTransformer(Money.of(request.initialBuildingCost(), "USD"), request.xCoordinate(), request.yCoordinate(), Money.of(request.recurringMaintenanceCost(), "USD"));


        return transformer;
    }

    @GetMapping("/power-companies/{shortName}/transformers")
    public List<Transformer> getTransformers(@PathVariable String shortName) {
        PowerCompany company = getRequiredPowerCompany(shortName);
        return company.getTransformers();
    }

    @GetMapping("/power-companies/{shortName}/power-plants/{powerPlantId}/substations/{substationId}/transformers/{transformerId}")
    public Transformer getTransformer(@PathVariable String shortName, @PathVariable String powerPlantId, @PathVariable String substationId, @PathVariable String transformerId) {
        return getRequiredTransformer(shortName, powerPlantId, substationId, transformerId);
    }

    // -------------------------
    // Customers
    // -------------------------

    @PostMapping("/power-companies/{shortName}/power-plants/{powerPlantId}/substations/{substationId}/transformers/{transformerId}/customers")
    public Customer addCustomer(@PathVariable String shortName, @PathVariable String powerPlantId, @PathVariable String substationId, @PathVariable String transformerId, @RequestBody AddCustomerRequest request) {
        Transformer transformer = getRequiredTransformer(shortName, powerPlantId, substationId, transformerId);
        Customer customer = transformer.addCustomer(request.name(), request.xCoordinate(), request.yCoordinate(), request.commercialResident(), request.powerUsagePerDay());


        return customer;
    }

    @GetMapping("/power-companies/{shortName}/customers")
    public List<Customer> getCustomers(@PathVariable String shortName) {
        PowerCompany company = getRequiredPowerCompany(shortName);
        return company.getCustomers();
    }

    @GetMapping("/power-companies/{shortName}/customers/{accountId}")
    public Customer getCustomer(@PathVariable String shortName, @PathVariable String accountId) {
        return getRequiredCustomer(shortName, accountId);
    }

    // -------------------------
    // Gophers
    // -------------------------

    @PostMapping("/gophers")
    public Gopher createGopher(@RequestBody CreateGopherRequest request) {
        Gopher gopher = app.createGopher(request.name(), request.xCoordinate(), request.yCoordinate(), request.destroyFrequency(), request.severityLevel(), toDate(request.creationDate()));


        return gopher;
    }

    @GetMapping("/gophers")
    public List<Gopher> getGophers() {
        return app.getGophers();
    }

    @GetMapping("/gophers/{name}")
    public Gopher getGopher(@PathVariable String name) {
        Gopher gopher = app.getGophers(name);

        if (gopher == null) {
            throw new RuntimeException("Gopher not found: " + name);
        }

        return gopher;
    }

    @PutMapping("/gophers/{name}/move")
    public Gopher moveGopher(@PathVariable String name, @RequestBody MoveGopherRequest request) {
        Gopher gopher = app.getGophers(name);

        if (gopher == null) {
            throw new RuntimeException("Gopher not found: " + name);
        }

        gopher.moveGopher(request.xCoordinate(), request.yCoordinate(), toDate(request.date()));


        return gopher;
    }

    @PutMapping("/gophers/{name}/move-random")
    public Gopher moveGopherRandom(@PathVariable String name, @RequestParam String date) {
        Gopher gopher = app.getGophers(name);

        if (gopher == null) {
            throw new RuntimeException("Gopher not found: " + name);
        }

        gopher.moveGopher(toDate(date));


        return gopher;
    }

    @PostMapping("/gophers/{name}/destroy")
    public Gopher destroyWithGopher(@PathVariable String name, @RequestParam(required = false) String date) {
        Gopher gopher = app.getGophers(name);

        if (gopher == null) {
            throw new RuntimeException("Gopher not found: " + name);
        }

        Date issueDate = (date == null || date.isBlank())
                ? Date.from(LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant())
                : toDate(date);
        gopher.gopherDestroy(issueDate);
        return gopher;
    }

    @DeleteMapping("/gophers/{name}")
    public String deactivateGopher(@PathVariable String name) {
        Gopher removed = app.removeGopher(name);

        if (removed == null) {
            throw new RuntimeException("Gopher not found: " + name);
        }


        return "Gopher removed";
    }

    // -------------------------
    // Billing Cycles
    // -------------------------

    @PostMapping("/power-companies/{shortName}/billing-cycles")
    public BillingCycle createBillingCycle(@PathVariable String shortName, @RequestBody CreateBillingCycleRequest request) {
        PowerCompany company = getRequiredPowerCompany(shortName);
        BillingCycle billingCycle = company.createBillingCycle(toDate(request.startDate()), toDate(request.endDate()));


        return billingCycle;
    }

    @GetMapping("/power-companies/{shortName}/billing-cycles")
    public List<BillingCycle> getBillingCycles(@PathVariable String shortName) {
        PowerCompany company = getRequiredPowerCompany(shortName);
        return company.getBillingCycles();
    }

    @GetMapping("/power-companies/{shortName}/billing-cycles/{billingCycleId}")
    public BillingCycle getBillingCycle(@PathVariable String shortName, @PathVariable String billingCycleId) {
        return getRequiredBillingCycle(shortName, billingCycleId);
    }

    @GetMapping("/power-companies/{shortName}/billing-cycles/{billingCycleId}/customer-bills")
    public List<CustomerBill> getCustomerBills(@PathVariable String shortName, @PathVariable String billingCycleId) {
        BillingCycle billingCycle = getRequiredBillingCycle(shortName, billingCycleId);
        return billingCycle.getCustomerBills();
    }

    // -------------------------
    // Maintenance Issues
    // -------------------------

    @PostMapping("/power-companies/{shortName}/maintenance-issues")
    public MaintenanceIssue createMaintenanceIssue(@PathVariable String shortName, @RequestBody CreateMaintenanceIssueRequest request) {
        PowerCompany company = getRequiredPowerCompany(shortName);
        Facility facility = getRequiredFacility(shortName, request.facilityId());

        MaintenanceIssue issue = company.createMaintenanceIssue(request.severityLevel(), facility, request.description(), toDate(request.issueDate()));


        return issue;
    }

    @GetMapping("/power-companies/{shortName}/maintenance-issues")
    public List<MaintenanceIssue> getMaintenanceIssues(@PathVariable String shortName) {
        PowerCompany company = getRequiredPowerCompany(shortName);
        return company.getMaintenanceIssues();
    }

    @GetMapping("/power-companies/{shortName}/maintenance-issues/{maintenanceIssueId}")
    public MaintenanceIssue getMaintenanceIssue(@PathVariable String shortName, @PathVariable String maintenanceIssueId) {
        PowerCompany company = getRequiredPowerCompany(shortName);
        MaintenanceIssue issue = company.getMaintenanceIssues(maintenanceIssueId);

        if (issue == null) {
            throw new RuntimeException("MaintenanceIssue not found: " + maintenanceIssueId);
        }

        return issue;
    }

    @PostMapping("/power-companies/{shortName}/maintenance-issues/{maintenanceIssueId}/assign-employee/{employeeId}")
    public MaintenanceIssue assignEmployeeToMaintenanceIssue(@PathVariable String shortName, @PathVariable String maintenanceIssueId, @PathVariable String employeeId) {
        PowerCompany company = getRequiredPowerCompany(shortName);
        Employee employee = getRequiredEmployee(employeeId);
        MaintenanceIssue issue = company.getMaintenanceIssues(maintenanceIssueId);

        if (issue == null) {
            throw new RuntimeException("MaintenanceIssue not found: " + maintenanceIssueId);
        }

        issue.assignEmployee(employee);


        return issue;
    }

    // -------------------------
    // Helper Methods
    // -------------------------

    private void applyPowerGridConfig(StartSimulationRequest request) {
        PowerGridConfig.setGopherDamageProximity(request.gopherDamageProximity());

        PowerGridConfig.setLowMinRepairHours(request.lowMinRepairHours());
        PowerGridConfig.setLowMaxRepairHours(request.lowMaxRepairHours());
        PowerGridConfig.setMediumMinRepairHours(request.mediumMinRepairHours());
        PowerGridConfig.setMediumMaxRepairHours(request.mediumMaxRepairHours());
        PowerGridConfig.setHighMinRepairHours(request.highMinRepairHours());
        PowerGridConfig.setHighMaxRepairHours(request.highMaxRepairHours());
        PowerGridConfig.setCrucialMinRepairHours(request.crucialMinRepairHours());
        PowerGridConfig.setCrucialMaxRepairHours(request.crucialMaxRepairHours());

        PowerGridConfig.setLowMinMaterialCost(request.lowMinMaterialCost());
        PowerGridConfig.setLowMaxMaterialCost(request.lowMaxMaterialCost());
        PowerGridConfig.setMediumMinMaterialCost(request.mediumMinMaterialCost());
        PowerGridConfig.setMediumMaxMaterialCost(request.mediumMaxMaterialCost());
        PowerGridConfig.setHighMinMaterialCost(request.highMinMaterialCost());
        PowerGridConfig.setHighMaxMaterialCost(request.highMaxMaterialCost());
        PowerGridConfig.setCrucialMinMaterialCost(request.crucialMinMaterialCost());
        PowerGridConfig.setCrucialMaxMaterialCost(request.crucialMaxMaterialCost());

        PowerGridConfig.setMaxPoplToSubDistance(request.maxPoplToSubDistance());
        PowerGridConfig.setMaxSubToTranDistance(request.maxSubToTranDistance());
        PowerGridConfig.setMaxTranToCustDistance(request.maxTranToCustDistance());

        PowerGridConfig.setMaxPowerplantConnections(request.maxPowerplantConnections());
        PowerGridConfig.setMaxSubstationConnections(request.maxSubstationConnections());
        PowerGridConfig.setMaxTransformerConnections(request.maxTransformerConnections());
    }

    private PowerCompany getRequiredPowerCompany(String shortName) {
        PowerCompany company = app.getPowerCompanies(shortName);

        if (company == null) {
            throw new RuntimeException("PowerCompany not found: " + shortName);
        }

        return company;
    }

    private Employee getRequiredEmployee(String employeeId) {
        Employee employee = app.getEmployees(employeeId);

        if (employee == null) {
            throw new RuntimeException("Employee not found: " + employeeId);
        }

        return employee;
    }

    private PowerPlant getRequiredPowerPlant(String shortName, String powerPlantId) {
        PowerCompany company = getRequiredPowerCompany(shortName);

        for (PowerPlant powerPlant : company.getPowerPlants()) {
            if (powerPlant.getId().equals(powerPlantId)) {
                return powerPlant;
            }
        }

        throw new RuntimeException("PowerPlant not found: " + powerPlantId);
    }

    private Substation getRequiredSubstation(String shortName, String powerPlantId, String substationId) {
        PowerPlant powerPlant = getRequiredPowerPlant(shortName, powerPlantId);
        Substation substation = powerPlant.getSubstations(substationId);

        if (substation == null) {
            throw new RuntimeException("Substation not found: " + substationId);
        }

        return substation;
    }

    private Transformer getRequiredTransformer(String shortName, String powerPlantId, String substationId, String transformerId) {
        Substation substation = getRequiredSubstation(shortName, powerPlantId, substationId);
        Transformer transformer = substation.getTransformers(transformerId);

        if (transformer == null) {
            throw new RuntimeException("Transformer not found: " + transformerId);
        }

        return transformer;
    }

    private Facility getRequiredFacility(String shortName, String facilityId) {
        PowerCompany company = getRequiredPowerCompany(shortName);

        for (PowerPlant powerPlant : company.getPowerPlants()) {
            if (powerPlant.getId().equals(facilityId)) {
                return powerPlant;
            }

            for (Substation substation : powerPlant.getSubstations()) {
                if (substation.getId().equals(facilityId)) {
                    return substation;
                }

                for (Transformer transformer : substation.getTransformers()) {
                    if (transformer.getId().equals(facilityId)) {
                        return transformer;
                    }
                }
            }
        }

        throw new RuntimeException("Facility not found: " + facilityId);
    }

    private Customer getRequiredCustomer(String shortName, String accountId) {
        PowerCompany company = getRequiredPowerCompany(shortName);

        for (Customer customer : company.getCustomers()) {
            if (customer.getAccountId().equals(accountId)) {
                return customer;
            }
        }

        throw new RuntimeException("Customer not found: " + accountId);
    }

    private BillingCycle getRequiredBillingCycle(String shortName, String billingCycleId) {
        PowerCompany company = getRequiredPowerCompany(shortName);

        for (BillingCycle billingCycle : company.getBillingCycles()) {
            if (billingCycle.getId().equals(billingCycleId)) {
                return billingCycle;
            }
        }

        throw new RuntimeException("BillingCycle not found: " + billingCycleId);
    }

    private Date toDate(String date) {
        return Date.from(LocalDate.parse(date).atStartOfDay(ZoneId.systemDefault()).toInstant());
    }

    // -------------------------
    // Request Records
    // -------------------------

    public record StartSimulationRequest(
            int width,
            int height,
            int gopherDamageProximity,
            int lowMinRepairHours,
            int lowMaxRepairHours,
            int mediumMinRepairHours,
            int mediumMaxRepairHours,
            int highMinRepairHours,
            int highMaxRepairHours,
            int crucialMinRepairHours,
            int crucialMaxRepairHours,
            int lowMinMaterialCost,
            int lowMaxMaterialCost,
            int mediumMinMaterialCost,
            int mediumMaxMaterialCost,
            int highMinMaterialCost,
            int highMaxMaterialCost,
            int crucialMinMaterialCost,
            int crucialMaxMaterialCost,
            int maxPoplToSubDistance,
            int maxSubToTranDistance,
            int maxTranToCustDistance,
            int maxPowerplantConnections,
            int maxSubstationConnections,
            int maxTransformerConnections
    ) {}

    public record CreatePowerCompanyRequest(
            String longName,
            String shortName,
            double commercialRate,
            double residentialRate
    ) {}

    public record CreateEmployeeRequest(
            String name,
            double hourlyRate
    ) {}

    public record BuildPowerPlantRequest(
            double initialBuildingCost,
            int xCoordinate,
            int yCoordinate,
            double powerProductionCost
    ) {}

    public record BuildSubstationRequest(
            double initialBuildingCost,
            int xCoordinate,
            int yCoordinate,
            double recurringMaintenanceCost
    ) {}

    public record BuildTransformerRequest(
            double initialBuildingCost,
            int xCoordinate,
            int yCoordinate,
            double recurringMaintenanceCost
    ) {}

    public record AddCustomerRequest(
            String name,
            int xCoordinate,
            int yCoordinate,
            boolean commercialResident,
            int powerUsagePerDay
    ) {}

    public record CreateGopherRequest(
            String name,
            int xCoordinate,
            int yCoordinate,
            int destroyFrequency,
            SeverityLevel severityLevel,
            String creationDate
    ) {}

    public record MoveGopherRequest(
            int xCoordinate,
            int yCoordinate,
            String date
    ) {}

    public record CreateBillingCycleRequest(
            String startDate,
            String endDate
    ) {}

    public record CreateMaintenanceIssueRequest(
            String facilityId,
            SeverityLevel severityLevel,
            String description,
            String issueDate
    ) {}
}
