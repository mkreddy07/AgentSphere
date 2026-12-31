package com.aido;

import com.aido.config.AppConfig;
import org.apache.catalina.Context;
import org.apache.catalina.Wrapper;
import org.apache.catalina.startup.Tomcat;
import org.springframework.web.context.support.AnnotationConfigWebApplicationContext;
import org.springframework.web.servlet.DispatcherServlet;

import java.nio.file.Files;
import java.nio.file.Path;

public class Main {

    public static void main(String[] args) throws Exception {
        String key = System.getenv("OPENROUTER_API_KEY");
        if (key == null || key.isBlank()) {
            System.err.println("Set OPENROUTER_API_KEY first, for example: export OPENROUTER_API_KEY=sk-or-...");
            System.exit(1);
        }

        AnnotationConfigWebApplicationContext spring = new AnnotationConfigWebApplicationContext();
        spring.register(AppConfig.class);

        Path base = Files.createTempDirectory("agent-tomcat");
        Tomcat tomcat = new Tomcat();
        tomcat.setBaseDir(base.toString());
        tomcat.setPort(Integer.parseInt(System.getenv().getOrDefault("PORT", "8080")));

        Context web = tomcat.addContext("", base.toString());
        Wrapper servlet = Tomcat.addServlet(web, "dispatcher", new DispatcherServlet(spring));
        servlet.setLoadOnStartup(1);
        web.addServletMappingDecoded("/", "dispatcher");

        tomcat.getConnector();
        tomcat.start();
        java.util.Arrays.stream(spring.getBeanDefinitionNames())
                .filter(n -> n.toLowerCase().contains("controller") || n.toLowerCase().contains("service"))
                .forEach(n -> System.out.println("BEAN: " + n));
        tomcat.getServer().await();
    }
}