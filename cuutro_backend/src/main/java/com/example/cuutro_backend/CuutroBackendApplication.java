package com.example.cuutro_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

import com.example.cuutro_backend.config.AiIngestProperties;
import com.example.cuutro_backend.config.BankLedgerProperties;
import com.example.cuutro_backend.config.GeminiProperties;

@SpringBootApplication
@EnableConfigurationProperties({BankLedgerProperties.class, GeminiProperties.class, AiIngestProperties.class})
public class CuutroBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(CuutroBackendApplication.class, args);
	}

}
