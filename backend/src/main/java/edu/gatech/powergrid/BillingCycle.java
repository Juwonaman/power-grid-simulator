package edu.gatech.powergrid;

import org.javamoney.moneta.Money;
import java.util.Date;
import java.util.HashMap;
import java.util.UUID;

public class BillingCycle {

    private String id;
    private Date startDate;
    private Date endDate;
    private HashMap<String, CustomerBill> customerBills;
    private Money totalRevenue;
    private Money totalMaintenanceCost;
    private Money totalGenerationCost;

    public BillingCycle(Date startDate, Date endDate) {
        this.id = UUID.randomUUID().toString();
        this.startDate = startDate;
        this.endDate = endDate;
    }
}