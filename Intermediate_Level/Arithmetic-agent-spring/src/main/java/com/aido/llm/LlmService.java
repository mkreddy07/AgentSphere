package com.aido.llm;

import com.aido.config.AgentProperties;
import com.aido.exception.LlmException;
import com.aido.service.Operation;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.LoggerFactory;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.slf4j.LoggerFactory;
import org.slf4j.Logger;
/** The only class that talks to the LLM. It parses the user's text and reports the decision. */
@Service
public class LlmService {

    private final RestClient client;
    private final AgentProperties props;
    private final ObjectMapper mapper;

    public static final Logger log = LoggerFactory.getLogger(LlmService.class);

    public LlmService(AgentProperties props, ObjectMapper mapper) {
        // Strip stray quotes, commas and spaces from the key.
        String key = props.apiKey() == null ? "" : props.apiKey().replaceAll("^[\\s\"']+|[\\s\"',]+$", "");
        if (key.isEmpty()) {
            throw new IllegalStateException("OPENROUTER_API_KEY is not set");
        }
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(10_000);
        factory.setReadTimeout(60_000);
        this.client = RestClient.builder()
                .baseUrl(props.baseUrl())
                .requestFactory(factory)
                .defaultHeader("Authorization", "Bearer " + key)
                .build();
        this.props = props;
        this.mapper = mapper;
    }

    public LlmDecision decide(String userPrompt) {
        log.info("received user prompt :"+userPrompt);
        Map<String, Object> body = Map.<String, Object>of(
                "model", props.model(),
                "max_tokens", 500,
                "reasoning", Map.of("enabled", false),
                "tools", tools(),
                "messages", List.of(
                        Map.of("role", "system", "content", props.systemPrompt()),
                        Map.of("role", "user", "content", userPrompt)));

        JsonNode root;
        try {
            root = client.post().uri("/chat/completions").body(body).retrieve().body(JsonNode.class);
        } catch (RestClientResponseException e) {
            String text = e.getResponseBodyAsString();
            throw new LlmException("LLM replied " + e.getStatusCode().value() + ": "
                    + text.substring(0, Math.min(300, text.length())), e);
        } catch (RestClientException e) {
            throw new LlmException("LLM request failed: " + e.getMessage(), e);
        }

        JsonNode message = root == null ? null : root.path("choices").path(0).path("message");
        if (message == null || message.isMissingNode()) {
            throw new LlmException("The LLM returned no message");
        }
        JsonNode calls = message.path("tool_calls");
        if (calls.isArray() && calls.size() == 1) {
            JsonNode function = calls.get(0).path("function");
            try {
                return LlmDecision.operation(function.path("name").asText(),
                        mapper.readTree(function.path("arguments").asText("{}")));
            } catch (JsonProcessingException e) {
                throw new LlmException("The LLM sent unreadable tool arguments", e);
            }
        }
        // No call (a plain reply), or several calls (no single operation to run).
        return LlmDecision.text(calls.isArray() && calls.size() > 1 ? "" : message.path("content").asText(""));
    }

    private List<Map<String, Object>> tools() {
        List<Map<String, Object>> tools = new ArrayList<>();
        for (Operation op : Operation.values()) {
            Map<String, Object> properties = new LinkedHashMap<>();
            List<String> required = new ArrayList<>(List.of("a"));
            properties.put("a", Map.of("type", "number"));
            if (op.arity() == 2) {
                properties.put("b", Map.of("type", "number"));
                required.add("b");
            }
            tools.add(Map.<String, Object>of("type", "function", "function", Map.<String, Object>of(
                    "name", op.toolName(),
                    "description", op.description(),
                    "parameters", Map.<String, Object>of("type", "object", "properties", properties, "required", required))));
        }
        return tools;
    }
}