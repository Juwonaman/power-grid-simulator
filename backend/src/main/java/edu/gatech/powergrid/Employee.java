package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.Date;
import java.util.UUID;

public class Employee {

    private String name;
    private final String id;
    private Date startDate;
    private Money hourlyRate;
    private PowerCompany powerCompany;


    public Employee(String name, Date startDate, Money hourlyRate) {
        this.name = name;
        this.id = UUID.randomUUID().toString();
        this.startDate = startDate;
        this.hourlyRate = hourlyRate;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getId() {
        return id;
    }

    public Date getStartDate() {
        return startDate;
    }

    public void setStartDate(Date startDate) {
        this.startDate = startDate;
    }

    public Money getHourlyRate() {
        return hourlyRate;
    }

    public void setHourlyRate(Money hourlyRate) {
        this.hourlyRate = hourlyRate;
    }

    public PowerCompany getPowerCompany() {
        return powerCompany;
    }

    public void setPowerCompany(PowerCompany powerCompany) {
        this.powerCompany = powerCompany;
    }
}