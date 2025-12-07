package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.LoginRequest;
import cz.cvut.fit.expensetracker.dto.LoginResponse;
import cz.cvut.fit.expensetracker.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.*;

import java.util.Objects;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "User authentication and JWT token generation")
public class AuthController {
    private final UserService userService;

    @Operation(summary = "User login", description = "Authenticate user and receive JWT token for API access")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully authenticated"),
        @ApiResponse(responseCode = "401", description = "Invalid credentials")
    })
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody @NonNull LoginRequest request) {
        // @Valid ensures username and password are not null, but we use Objects.requireNonNull for null safety
        String username = Objects.requireNonNull(request.getUsername(), "Username cannot be null");
        String password = Objects.requireNonNull(request.getPassword(), "Password cannot be null");
        LoginResponse response = userService.login(username, password);
        return ResponseEntity.ok(response);
    }
}

