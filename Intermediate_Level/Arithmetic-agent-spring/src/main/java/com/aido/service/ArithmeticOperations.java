package com.aido.service;

import org.springframework.stereotype.Component;

@Component
public class ArithmeticOperations {

    public double addition(double a, double b)
    {
        return  a+b;
    }
    public double subtract(double a, double b)
    {
        return a-b;
    }
    public double multiply(double a, double b) { return a * b; }

    public double divide(double a, double b) { return a / b; }

    public double power(double base, double exponent)
    {
        return Math.pow(base, exponent);
    }

    public double squareRoot(double a)
    {
        return Math.sqrt(a);
    }
}
