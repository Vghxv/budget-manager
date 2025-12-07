package cz.cvut.fit.expensetracker.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Contact;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.annotations.servers.Server;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
    info = @Info(
        title = "Personal Expense Tracker API",
        version = "1.0.0",
        description = "REST API for managing personal expenses, income, and financial transactions. " +
                     "Features include user authentication, transaction management with multi-tag support, " +
                     "money source tracking, and comprehensive reporting capabilities.",
        contact = @Contact(
            name = "BIE-TJV Semestral Project",
            url = "https://gitlab.fit.cvut.cz/hsiaogen/budget-manager-bie-tjv"
        )
    ),
    servers = {
        @Server(url = "http://localhost:8080", description = "Local development server"),
        @Server(url = "http://localhost:8080/api", description = "Local API endpoint")
    }
)
@SecurityScheme(
    name = "Bearer Authentication",
    type = SecuritySchemeType.HTTP,
    bearerFormat = "JWT",
    scheme = "bearer",
    description = "JWT authentication. Use the /api/auth/login endpoint to obtain a token."
)
public class OpenApiConfig {
}
