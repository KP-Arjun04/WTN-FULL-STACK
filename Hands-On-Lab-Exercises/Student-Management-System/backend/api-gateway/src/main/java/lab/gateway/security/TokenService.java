package lab.gateway.security;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;

@Component
public class TokenService {
    private static final Base64.Encoder ENCODER = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder DECODER = Base64.getUrlDecoder();
    private final ObjectMapper mapper;
    private final byte[] secret;
    public TokenService(ObjectMapper mapper, @Value("${app.jwt.secret}") String secret) {
        this.mapper = mapper;
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
        if (this.secret.length < 32) throw new IllegalArgumentException("JWT secret must contain at least 32 bytes");
    }
    public String issue(String username, String role) {
        try {
            String header = ENCODER.encodeToString(mapper.writeValueAsBytes(Map.of("alg", "HS256", "typ", "JWT")));
            long expires = Instant.now().plusSeconds(8 * 60 * 60).getEpochSecond();
            String payload = ENCODER.encodeToString(mapper.writeValueAsBytes(Map.of("sub", username, "role", role, "iat", Instant.now().getEpochSecond(), "exp", expires)));
            String unsigned = header + "." + payload;
            return unsigned + "." + ENCODER.encodeToString(sign(unsigned));
        } catch (Exception e) { throw new IllegalStateException("Could not issue JWT", e); }
    }
    public String role(String token) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 3) return null;
            JsonNode header = mapper.readTree(DECODER.decode(parts[0]));
            if (!"HS256".equals(header.path("alg").asText())) return null;
            String unsigned = parts[0] + "." + parts[1];
            if (!MessageDigest.isEqual(sign(unsigned), DECODER.decode(parts[2]))) return null;
            JsonNode claims = mapper.readTree(DECODER.decode(parts[1]));
            if (claims.path("exp").asLong(0) <= Instant.now().getEpochSecond()) return null;
            String role = claims.path("role").asText("");
            return role.equals("ADMIN") || role.equals("FACULTY") || role.equals("STUDENT") ? role : null;
        } catch (Exception e) { return null; }
    }
    private byte[] sign(String value) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret, "HmacSHA256"));
        return mac.doFinal(value.getBytes(StandardCharsets.US_ASCII));
    }
}
