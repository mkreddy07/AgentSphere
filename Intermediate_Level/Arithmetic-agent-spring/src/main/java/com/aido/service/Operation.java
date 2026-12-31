package com.aido.service;
import java.util.Arrays;
import java.util.Optional;
import java.util.regex.Pattern;


/**
 * The tools the LLM may choose from. To add one: add a constant here, a method in
 * ArithmeticOperations, and a case in AgentService (the compiler reminds you).
 * "signal" is a safety check: the user's text must really ask for that operation.
 */


public enum Operation {
    ADD("add", "Add two numbers: a + b", 2, "\\+|\\b(add\\w*|plus|sum|total)\\b"),
    SUB("sub", "Subtract: a - b", 2, "-|\\b(subtract\\w*|minus|difference)\\b"),
    MUL("mul", "Multiply: a * b", 2, "[*\u00d7]|\\bx\\b|\\b(multipl\\w*|product|times)\\b"),
    DIV("div", "Divide: a / b", 2, "[/\u00f7]|\\b(divid\\w*|quotient)\\b"),
    POWER("power", "Raise a to the power b", 2, "\\^|\\*\\*|\\b(power|squared|cubed|exponent)\\b"),
    SQRT("sqrt", "Square root of a", 1, "\u221a|\\b(square\\s*root|sqrt)\\b");

    private final String toolName;
    private final String description;
    private final int arity;
    private final Pattern signal;

    Operation(String toolName, String description, int arity, String signal) {
        this.toolName = toolName;
        this.description = description;
        this.arity = arity;
        this.signal = Pattern.compile(signal, Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    }

    public String toolName() { return toolName; }
    public String description() { return description; }
    public int arity() { return arity; }

    public boolean matches(String prompt) {
        return signal.matcher(prompt).find();
    }

    public static Optional<Operation> fromTool(String name) {
        return Arrays.stream(values()).filter(op -> op.toolName.equals(name)).findFirst();
    }
}