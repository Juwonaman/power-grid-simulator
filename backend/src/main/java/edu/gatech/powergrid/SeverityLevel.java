package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.Random;

public enum SeverityLevel {
    LOW(PowerGridConfig.LOW_MIN_REPAIR_HOURS, PowerGridConfig.LOW_MAX_REPAIR_HOURS, PowerGridConfig.LOW_MIN_MATERIAL_COST, PowerGridConfig.LOW_MAX_MATERIAL_COST),
    MEDIUM(PowerGridConfig.MEDIUM_MIN_REPAIR_HOURS, PowerGridConfig.MEDIUM_MAX_REPAIR_HOURS, PowerGridConfig.MEDIUM_MIN_MATERIAL_COST, PowerGridConfig.MEDIUM_MAX_MATERIAL_COST),
    HIGH(PowerGridConfig.HIGH_MIN_REPAIR_HOURS, PowerGridConfig.HIGH_MAX_REPAIR_HOURS, PowerGridConfig.HIGH_MIN_MATERIAL_COST, PowerGridConfig.HIGH_MAX_MATERIAL_COST),
    CRITICAL(PowerGridConfig.CRUCIAL_MIN_REPAIR_HOURS, PowerGridConfig.CRUCIAL_MAX_REPAIR_HOURS, PowerGridConfig.CRUCIAL_MIN_MATERIAL_COST, PowerGridConfig.CRUCIAL_MAX_MATERIAL_COST);

    private final int minHours;
    private final int maxHours;
    private final int minMaterialCost;
    private final int maxMaterialCost;

    SeverityLevel(int minHours, int maxHours, int minMaterialCost, int maxMaterialCost) {
        this.minHours = minHours;
        this.maxHours = maxHours;
        this.minMaterialCost = minMaterialCost;
        this.maxMaterialCost = maxMaterialCost;
    }

    public int getRandomHours() {
        Random random = new Random();
        return random.nextInt(maxHours - minHours + 1) + minHours;
    }

    public Money getRandomMaterialCost() {
        Random random = new Random();
        return Money.of(random.nextInt(maxMaterialCost - minMaterialCost + 1) + minMaterialCost, "USD");
    }
}