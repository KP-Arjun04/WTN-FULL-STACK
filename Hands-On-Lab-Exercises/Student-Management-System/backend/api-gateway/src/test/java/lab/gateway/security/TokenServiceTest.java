package lab.gateway.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class TokenServiceTest {
    private final TokenService tokens = new TokenService(new ObjectMapper(), "test-key-must-be-at-least-thirty-two-bytes");
    @Test void issuesAndValidatesRoleToken() { assertEquals("FACULTY", tokens.role(tokens.issue("faculty", "FACULTY"))); }
    @Test void rejectsTamperedToken() { String token=tokens.issue("admin", "ADMIN"); assertNull(tokens.role(token.substring(0, token.length()-2)+"xx")); }
    @Test void rejectsMalformedToken() { assertNull(tokens.role("not-a-jwt")); }
}
