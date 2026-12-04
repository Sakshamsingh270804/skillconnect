package com.skillconnect.enrollmentservice.service;

import com.skillconnect.enrollmentservice.dto.AuthResponse;
import com.skillconnect.enrollmentservice.dto.LoginRequest;
import com.skillconnect.enrollmentservice.dto.RegisterRequest;
import com.skillconnect.enrollmentservice.model.Role;
import com.skillconnect.enrollmentservice.model.User;
import com.skillconnect.enrollmentservice.repository.UserRepository;
import com.skillconnect.enrollmentservice.security.JwtUtil;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private AuthService service;

    private User existingStudent() {
        User u = new User();
        u.setId(1L);
        u.setName("Test Student");
        u.setEmail("student@test.com");
        u.setPassword("hashed");
        u.setRole(Role.STUDENT);
        return u;
    }

    @Test
    void login_validCredentials_returnsToken() {
        when(userRepository.findByEmail("student@test.com")).thenReturn(Optional.of(existingStudent()));
        when(passwordEncoder.matches("secret123", "hashed")).thenReturn(true);
        when(jwtUtil.generateToken(1L, "student@test.com", "STUDENT")).thenReturn("token123");

        AuthResponse response = service.login(new LoginRequest("student@test.com", "secret123"));

        assertEquals("token123", response.token());
        assertEquals("STUDENT", response.role());
    }

    @Test
    void login_wrongPassword_throwsUnauthorized() {
        when(userRepository.findByEmail("student@test.com")).thenReturn(Optional.of(existingStudent()));
        when(passwordEncoder.matches("wrongpass", "hashed")).thenReturn(false);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.login(new LoginRequest("student@test.com", "wrongpass")));

        assertEquals(401, ex.getStatusCode().value());
    }

    @Test
    void login_unknownEmail_throwsUnauthorized() {
        when(userRepository.findByEmail("nobody@test.com")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.login(new LoginRequest("nobody@test.com", "secret123")));

        assertEquals(401, ex.getStatusCode().value());
    }

    @Test
    void register_newEmail_createsStudentWithHashedPassword() {
        when(userRepository.existsByEmail("new@test.com")).thenReturn(false);
        when(passwordEncoder.encode("secret123")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(5L);
            return u;
        });
        when(jwtUtil.generateToken(5L, "new@test.com", "STUDENT")).thenReturn("tok");

        AuthResponse response = service.register(new RegisterRequest("New User", "new@test.com", "secret123"));

        assertEquals("STUDENT", response.role());
        verify(userRepository).save(argThat(u -> "hashed".equals(u.getPassword())));
    }

    @Test
    void register_duplicateEmail_throwsConflict() {
        when(userRepository.existsByEmail("student@test.com")).thenReturn(true);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.register(new RegisterRequest("Dup", "student@test.com", "secret123")));

        assertEquals(409, ex.getStatusCode().value());
    }
}