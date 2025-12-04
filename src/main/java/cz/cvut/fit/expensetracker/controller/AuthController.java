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
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.*;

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
        try {
            String username = request.getUsername();
            String password = request.getPassword();
            if (username == null || password == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }
            LoginResponse response = userService.login(username, password);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }
}

