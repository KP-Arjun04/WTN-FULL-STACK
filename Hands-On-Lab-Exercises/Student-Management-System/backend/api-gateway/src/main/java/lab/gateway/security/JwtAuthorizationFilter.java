package lab.gateway.security;

import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;
import java.nio.charset.StandardCharsets;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class JwtAuthorizationFilter implements GlobalFilter {
    private final TokenService tokens;
    public JwtAuthorizationFilter(TokenService tokens) { this.tokens = tokens; }
    @Override public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest().getURI().getPath();
        if (!path.startsWith("/api/")) return chain.filter(exchange);
        String authorization = exchange.getRequest().getHeaders().getFirst("Authorization");
        String role = authorization != null && authorization.startsWith("Bearer ") ? tokens.role(authorization.substring(7)) : null;
        if (role == null) return reject(exchange, HttpStatus.UNAUTHORIZED, "A valid Bearer token is required");
        String method = exchange.getRequest().getMethod().name();
        boolean write = method.equals("POST") || method.equals("PUT") || method.equals("PATCH") || method.equals("DELETE");
        if (write && role.equals("STUDENT")) return reject(exchange, HttpStatus.FORBIDDEN, "Admin or Faculty role required");
        return chain.filter(exchange);
    }
    private Mono<Void> reject(ServerWebExchange exchange, HttpStatus status, String message) {
        var response = exchange.getResponse();
        response.setStatusCode(status);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        byte[] body = ("{\"error\":\"" + message + "\"}").getBytes(StandardCharsets.UTF_8);
        return response.writeWith(Mono.just(response.bufferFactory().wrap(body)));
    }
}
