package com.aido.llm;

import com.fasterxml.jackson.databind.JsonNode;


public record LlmDecision(String tool, JsonNode args, String message) {

    public static LlmDecision operation(String tool, JsonNode args) {
        return new LlmDecision(tool, args, null);
    }

    public static LlmDecision text(String message) {
        return new LlmDecision(null, null, message);
    }

    public boolean isOperation() {
        return tool != null;
    }
}




