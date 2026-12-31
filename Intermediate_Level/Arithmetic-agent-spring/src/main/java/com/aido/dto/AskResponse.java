package com.aido.dto;

public record AskResponse(String type, String message, String operation, Double result) {
    public static AskResponse result(String operation, double value, String message) {
        return new AskResponse("RESULT", message, operation, value);
    }
    public static AskResponse message(String message) {
        return new AskResponse("MESSAGE", message, null, null);
    }
    public static AskResponse error(String message) {
        return new AskResponse("ERROR", message, null, null);
    }
}
