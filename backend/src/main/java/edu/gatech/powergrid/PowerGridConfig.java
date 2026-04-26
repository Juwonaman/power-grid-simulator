package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

public class PowerGridConfig {

    private PowerGridConfig() {
    }

    public static int GOPHER_DAMAGE_PROXIMITY = 100;

    public static int LOW_MIN_REPAIR_HOURS = 1;
    public static int LOW_MAX_REPAIR_HOURS = 3;
    public static int MEDIUM_MIN_REPAIR_HOURS = 4;
    public static int MEDIUM_MAX_REPAIR_HOURS = 8;
    public static int HIGH_MIN_REPAIR_HOURS = 8;
    public static int HIGH_MAX_REPAIR_HOURS = 24;
    public static int CRUCIAL_MIN_REPAIR_HOURS = 24;
    public static int CRUCIAL_MAX_REPAIR_HOURS = 72;


    public static int LOW_MIN_MATERIAL_COST = 25;
    public static int LOW_MAX_MATERIAL_COST = 100;
    public static int MEDIUM_MIN_MATERIAL_COST = 100;
    public static int MEDIUM_MAX_MATERIAL_COST = 500;
    public static int HIGH_MIN_MATERIAL_COST = 500;
    public static int HIGH_MAX_MATERIAL_COST = 2000;
    public static int CRUCIAL_MIN_MATERIAL_COST = 2000;
    public static int CRUCIAL_MAX_MATERIAL_COST = 10000;


    public static int MAX_SUBSTATION_DISTANCE = 100;
    public static int MAX_TRANSFORMER_DISTANCE = 100;
    public static int MAX_CUSTOMER_DISTANCE = 100;

    public static int MAX_POWERPLANT_CONNECTIONS = 20;
    public static int MAX_SUBSTATION_CONNECTIONS = 10;
    public static int MAX_TRANSFORMER_CONNECTIONS = 5;


    public static void setGopherDamageProximity(int gopherDamageProximity) {
        GOPHER_DAMAGE_PROXIMITY = gopherDamageProximity;
    }

    public static void setLowMinRepairHours(int lowMinRepairHours) {
        LOW_MIN_REPAIR_HOURS = lowMinRepairHours;
    }

    public static void setLowMaxRepairHours(int lowMaxRepairHours) {
        LOW_MAX_REPAIR_HOURS = lowMaxRepairHours;
    }

    public static void setMediumMinRepairHours(int mediumMinRepairHours) {
        MEDIUM_MIN_REPAIR_HOURS = mediumMinRepairHours;
    }

    public static void setMediumMaxRepairHours(int mediumMaxRepairHours) {
        MEDIUM_MAX_REPAIR_HOURS = mediumMaxRepairHours;
    }

    public static void setHighMaxRepairHours(int highMaxRepairHours) {
        HIGH_MAX_REPAIR_HOURS = highMaxRepairHours;
    }

    public static void setHighMinRepairHours(int highMinRepairHours) {
        HIGH_MIN_REPAIR_HOURS = highMinRepairHours;
    }

    public static void setCrucialMinRepairHours(int crucialMinRepairHours) {
        CRUCIAL_MIN_REPAIR_HOURS = crucialMinRepairHours;
    }

    public static void setCrucialMaxRepairHours(int crucialMaxRepairHours) {
        CRUCIAL_MAX_REPAIR_HOURS = crucialMaxRepairHours;
    }

    public static void setCrucialMaxMaterialCost(int crucialMaxMaterialCost) {
        CRUCIAL_MAX_MATERIAL_COST = crucialMaxMaterialCost;
    }

    public static void setCrucialMinMaterialCost(int crucialMinMaterialCost) {
        CRUCIAL_MIN_MATERIAL_COST = crucialMinMaterialCost;
    }

    public static void setHighMaxMaterialCost(int highMaxMaterialCost) {
        HIGH_MAX_MATERIAL_COST = highMaxMaterialCost;
    }

    public static void setHighMinMaterialCost(int highMinMaterialCost) {
        HIGH_MIN_MATERIAL_COST = highMinMaterialCost;
    }

    public static void setMediumMaxMaterialCost(int mediumMaxMaterialCost) {
        MEDIUM_MAX_MATERIAL_COST = mediumMaxMaterialCost;
    }

    public static void setMediumMinMaterialCost(int mediumMinMaterialCost) {
        MEDIUM_MIN_MATERIAL_COST = mediumMinMaterialCost;
    }

    public static void setLowMaxMaterialCost(int lowMaxMaterialCost) {
        LOW_MAX_MATERIAL_COST = lowMaxMaterialCost;
    }

    public static void setLowMinMaterialCost(int lowMinMaterialCost) {
        LOW_MIN_MATERIAL_COST = lowMinMaterialCost;
    }

    public static void setMaxSubstationDistance(int maxSubstationDistance) {
        MAX_SUBSTATION_DISTANCE = maxSubstationDistance;
    }

    public static void setMaxTransformerDistance(int maxTransformerDistance) {
        MAX_TRANSFORMER_DISTANCE = maxTransformerDistance;
    }

    public static void setMaxCustomerDistance(int maxCustomerDistance) {
        MAX_CUSTOMER_DISTANCE = maxCustomerDistance;
    }

    public static void setMaxPowerplantConnections(int maxPowerplantConnections) {
        MAX_POWERPLANT_CONNECTIONS = maxPowerplantConnections;
    }

    public static void setMaxSubstationConnections(int maxSubstationConnections) {
        MAX_SUBSTATION_CONNECTIONS = maxSubstationConnections;
    }

    public static void setMaxTransformerConnections(int maxTransformerConnections) {
        MAX_TRANSFORMER_CONNECTIONS = maxTransformerConnections;
    }
}
