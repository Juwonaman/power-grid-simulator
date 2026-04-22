package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.Date;
import java.util.HashMap;

public class Gopher {

    private int xCoordinate;
    private int yCoordinate;
    private int destroyFrequency;
    private int damageLevel;

    public Gopher(int xCoordinate, int yCoordinate, int destroyFrequency, int damageLevel) {
        this.xCoordinate = xCoordinate;
        this.yCoordinate = yCoordinate;
        this.destroyFrequency = destroyFrequency;
        this.damageLevel = damageLevel;
    }

    public int getxCoordinate() {
        return xCoordinate;
    }

    public void setxCoordinate(int xCoordinate) {
        this.xCoordinate = xCoordinate;
    }

    public int getyCoordinate() {
        return yCoordinate;
    }

    public void setyCoordinate(int yCoordinate) {
        this.yCoordinate = yCoordinate;
    }

    public int getDestroyFrequency() {
        return destroyFrequency;
    }

    public void setDestroyFrequency(int destroyFrequency) {
        this.destroyFrequency = destroyFrequency;
    }

    public int getDamageLevel() {
        return damageLevel;
    }

    public void setDamageLevel(int damageLevel) {
        this.damageLevel = damageLevel;
    }

    public void moveGopher(int xCoordinate, int yCoordinate){
        setxCoordinate(xCoordinate);
        setyCoordinate(yCoordinate);
    }

}