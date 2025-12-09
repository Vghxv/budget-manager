package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.LoginResponse;
import cz.cvut.fit.expensetracker.dto.RegisterRequest;
import cz.cvut.fit.expensetracker.dto.UpdateUserRequest;
import cz.cvut.fit.expensetracker.dto.UserResponse;
import cz.cvut.fit.expensetracker.entity.User;
import cz.cvut.fit.expensetracker.entity.UserRole;
import cz.cvut.fit.expensetracker.exception.InvalidCredentialsException;
import cz.cvut.fit.expensetracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Objects;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public UserResponse register(@NonNull RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username already exists");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(UserRole.USER); // Default role is user
        
        user = userRepository.save(user);
        return toResponse(user);
    }

    @Transactional(readOnly = true)
    public LoginResponse login(@NonNull String username, @NonNull String password) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new InvalidCredentialsException("Invalid credentials"));

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new InvalidCredentialsException("Invalid credentials");
        }

        String token = jwtService.generateToken(user.getUsername(), user.getId(), user.getRole().getValue());
        return new LoginResponse(toResponse(user), token);
    }

    @Transactional(readOnly = true)
    public UserResponse getProfile(@NonNull Long userId) {
        User user = Objects.requireNonNull(
                userRepository.findById(userId)
                        .orElseThrow(() -> new IllegalArgumentException("User not found")),
                "User cannot be null");
        return toResponse(user);
    }

    @Transactional
    public UserResponse updateProfile(@NonNull Long userId, @NonNull UpdateUserRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (!user.getUsername().equals(request.getUsername()) && 
            userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username already exists");
        }
        if (!user.getEmail().equals(request.getEmail()) && 
            userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }

        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        
        user = userRepository.save(user);
        return toResponse(user);
    }

    @Transactional
    public void deleteUser(@NonNull Long userId) {
        User user = Objects.requireNonNull(
                userRepository.findById(userId)
                        .orElseThrow(() -> new IllegalArgumentException("User not found")),
                "User cannot be null");
        userRepository.delete(user);
    }

    private UserResponse toResponse(@NonNull User user) {
        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getCreatedAt(),
                user.getRole().getValue()
        );
    }
}

