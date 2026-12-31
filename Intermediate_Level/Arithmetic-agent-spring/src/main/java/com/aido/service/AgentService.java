package com.aido.service;
import com.aido.config.AgentProperties;
import com.aido.dto.AskResponse;
import com.aido.llm.LlmDecision;
import com.aido.llm.LlmService;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.MathContext;
import java.util.Optional;

@Service
public class AgentService {

    static final String HELP =
            "I do one operation at a time: subtract, multiply, divide, power or square root. No brackets or equations.";

    private final LlmService llm;
    private final ArithmeticOperations math;
    private final AgentProperties props;

    public AgentService(LlmService llm, ArithmeticOperations math, AgentProperties props) {
        this.llm = llm;
        this.math = math;
        this.props = props;
    }

    public AskResponse handle(String prompt) {
        LlmDecision decision = llm.decide(prompt);

        // No operation: the reply goes straight back to the controller and the user.
        if (!decision.isOperation()) {
            return AskResponse.message(textForUser(decision));
        }

        // The LLM chose a method. Check the choice, then call it.
        Optional<Operation> chosen = Operation.fromTool(decision.tool());
        if (chosen.isEmpty() || !chosen.get().matches(prompt)) {
            return AskResponse.message(HELP);
        }
        Operation op = chosen.get();
        double a = number(decision.args(), "a");
        double b = op.arity() == 2 ? number(decision.args(), "b") : 0;
        if (Double.isNaN(a) || Double.isNaN(b)) {
            return AskResponse.message(HELP);
        }

        double value = switch (op) {
            case ADD -> math.addition(a, b);
            case SUB -> math.subtract(a, b);
            case MUL -> math.multiply(a, b);
            case DIV -> math.divide(a, b);
            case POWER -> math.power(a, b);
            case SQRT -> math.squareRoot(a);
        };
        if (!Double.isFinite(value)) {
            return AskResponse.message("That has no number answer (divide by zero or square root of a negative?).");
        }

        String call = op.arity() == 2
                ? op.toolName() + "(" + plain(a) + ", " + plain(b) + ")"
                : op.toolName() + "(" + plain(a) + ")";
        return AskResponse.result(op.toolName(), Double.parseDouble(plain(value)), call + " = " + plain(value));
    }


    private String textForUser(LlmDecision decision) {
        String text = decision.message();
        return props.passthroughLlmText() && text != null && !text.isBlank() ? text.trim() : HELP;
    }

    private static double number(JsonNode args, String field) {
        JsonNode node = args.path(field);
        if (node.isNumber()) return node.asDouble();
        if (node.isTextual()) {
            try { return Double.parseDouble(node.asText().trim()); }
            catch (NumberFormatException e) { return Double.NaN; }
        }
        return Double.NaN;
    }

    private static String plain(double value) {
        return new BigDecimal(value).round(new MathContext(12)).stripTrailingZeros().toPlainString();
    }
}