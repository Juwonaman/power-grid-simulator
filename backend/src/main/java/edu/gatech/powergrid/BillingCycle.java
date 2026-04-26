package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.*;

public class BillingCycle {

    private final String id;
    private final Date startDate;
    private final Date endDate;
    private HashMap<String, CustomerBill> customerBills;
    private Money totalRevenue;
    private Money totalMaintenanceCost;
    private Money totalGenerationCost;
    private final PowerCompany powerCompany;
    private final AuditLog auditLog = AuditLog.getInstance();

    public BillingCycle(Date startDate, Date endDate, PowerCompany powerCompany) {
        this.id = UUID.randomUUID().toString();
        this.startDate = startDate;
        this.endDate = endDate;
        this.powerCompany = powerCompany;
        this.customerBills = new HashMap<>();

        auditLog.record("CREATE", "BillingCycle", this.id, "Created billing cycle from " + this.startDate + " to " + this.endDate, this.powerCompany.getShortName()
        );
    }

    public String getId() {
        return id;
    }

    public Date getStartDate() {
        return startDate;
    }

    public Date getEndDate() {
        return endDate;
    }

    public Money getTotalRevenue() {
        return totalRevenue;
    }

    public Money getTotalMaintenanceCost() {
        return totalMaintenanceCost;
    }

    public Money getTotalGenerationCost() {
        return totalGenerationCost;
    }

    public List<CustomerBill> getCustomerBills() {
        return new ArrayList<>(customerBills.values());
    }

    public PowerCompany getPowerCompany() {
        return powerCompany;
    }

    public void generateCustomerBills(List<Customer> customersList) {
        for (Customer customer : customersList) {
            CustomerBill customerBill = new CustomerBill(customer, this);
            customerBills.put(customerBill.getId(), customerBill);
            auditLog.record("CREATE","CustomerBill", this.id, "Generated Customer bill for Customer Account: " + customer.getAccountId() + "And billing cycle " + this.id, this.powerCompany.getShortName());
        }
    }
}