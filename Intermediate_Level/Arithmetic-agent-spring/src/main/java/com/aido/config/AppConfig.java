package com.aido.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.PropertySource;
import org.springframework.core.env.Environment;
import org.springframework.core.io.ClassPathResource;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

@Configuration
@EnableWebMvc
@ComponentScan("com.aido")
@PropertySource("classpath:agent.properties")
public class AppConfig implements WebMvcConfigurer {

    @Bean
    public AgentProperties agentProperties(Environment env) throws IOException {
        String prompt = new String(new ClassPathResource("system-prompt.txt").getInputStream().readAllBytes(),
                StandardCharsets.UTF_8).trim();

        return new AgentProperties(
                env.getProperty("agent.base-url"),
                env.getProperty("agent.model"),
                env.getProperty("OPENROUTER_API_KEY", ""),
                prompt,
                env.getProperty("agent.passthrough-llm-text", Boolean.class, true));
    }

    @Bean
    public ObjectMapper objectMapper() {
        return new ObjectMapper();
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**").addResourceLocations("classpath:/static/");
    }

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addRedirectViewController("/", "/index.html");
    }
}