package com.aido.controller;

import com.aido.dto.AskRequest;
import com.aido.dto.AskResponse;
import com.aido.service.AgentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** One generic endpoint: whatever the user types goes to the service layer unchanged. */
@RestController
@RequestMapping("/api")
public class AgentController {

    private static final String BAD_BODY = "Send JSON like {\"prompt\":\"12 * 3\"} (1 to 500 characters).";

    private final AgentService agentService;

    public AgentController(AgentService agentService) {
        this.agentService = agentService;
    }

    @PostMapping("/ask")
    public ResponseEntity<AskResponse> ask(@RequestBody AskRequest request) {
        String prompt = request.prompt() == null ? "" : request.prompt().trim();
        if (prompt.isEmpty() || prompt.length() > 500) {
            return ResponseEntity.badRequest().body(AskResponse.error(BAD_BODY));
        }
        return ResponseEntity.ok(agentService.handle(prompt));
    }
}