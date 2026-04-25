package edu.gatech.powergrid;

import org.javamoney.moneta.Money;

import java.util.Date;
import java.util.HashMap;
import java.util.Random;

public class Gopher {

    Grid grid = Grid.getInstance();

    private String name;
    private int xCoordinate;
    private int yCoordinate;
    private int destroyFrequency;
    private int damageLevel;

    public Gopher(String name, int xCoordinate, int yCoordinate, int destroyFrequency, int damageLevel) {
        this.name = name;
        this.xCoordinate = xCoordinate;
        this.yCoordinate = yCoordinate;
        this.destroyFrequency = destroyFrequency;
        this.damageLevel = damageLevel;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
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

    public void moveGopher(){
        Random random = new Random();

        setxCoordinate(random.nextInt(grid.getWidth()));
        setyCoordinate(random.nextInt(grid.getHeight()));
    }

}