package com.aido.config;

public record AgentProperties(String baseUrl, String model, String apiKey, String systemPrompt, boolean passthroughLlmText)
{

}