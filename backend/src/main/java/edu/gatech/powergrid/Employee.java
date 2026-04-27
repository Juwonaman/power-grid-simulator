package edu.gatech.powergrid;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.javamoney.moneta.Money;

import java.util.Date;
import java.util.UUID;

public class Employee {

    private String name;
    private final String id;
    private Date startDate;
    private Money hourlyRate;
    private PowerCompany powerCompany;


    public Employee(String name, Money hourlyRate) {
        this.name = name;
        this.id = UUID.randomUUID().toString();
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

    @JsonIgnore
    public PowerCompany getPowerCompany() {
        return powerCompany;
    }

    public void setPowerCompany(PowerCompany powerCompany) {
        this.powerCompany = powerCompany;
    }

    /**
     * Exposed in REST JSON for clients that need the employer without serializing
     * {@link #getPowerCompany()}.
     */
    public String getPowerCompanyShortName() {
        return powerCompany == null ? null : powerCompany.getShortName();
    }
}