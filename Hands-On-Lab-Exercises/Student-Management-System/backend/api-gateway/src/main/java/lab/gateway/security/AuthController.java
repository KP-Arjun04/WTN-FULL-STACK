package lab.gateway.security;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/auth")
public class AuthController {
    public record LoginRequest(String username, String password) {}
    public record LoginResponse(String accessToken, String tokenType, long expiresIn, String username, String role) {}
    private final TokenService tokens;
    public AuthController(TokenService tokens) { this.tokens = tokens; }
    @PostMapping("/login")
    public Mono<LoginResponse> login(@RequestBody LoginRequest request) {
        String role = roleFor(request.username(), request.password());
        if (role == null) return Mono.error(new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password"));
        return Mono.just(new LoginResponse(tokens.issue(request.username(), role), "Bearer", 28800, request.username(), role));
    }
    private String roleFor(String username, String password) {
        if ("admin".equals(username) && "admin123".equals(password)) return "ADMIN";
        if ("faculty".equals(username) && "faculty123".equals(password)) return "FACULTY";
        if ("student".equals(username) && "student123".equals(password)) return "STUDENT";
        return null;
    }
}
