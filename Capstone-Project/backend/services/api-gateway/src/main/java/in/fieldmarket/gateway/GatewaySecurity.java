package in.fieldmarket.gateway;

import in.fieldmarket.shared.Security;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.servlet.config.annotation.*;
import java.io.IOException;

@Configuration
public class GatewaySecurity {
  @Bean WebMvcConfigurer cors(@Value("${APP_CORS_ORIGINS:http://localhost:5173}") String origins) {
    return new WebMvcConfigurer() {
      @Override public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**").allowedOrigins(origins.split(",")).allowedMethods("GET","POST","PATCH","DELETE","OPTIONS").allowedHeaders("*");
      }
    };
  }
  @Bean OncePerRequestFilter gatewayTokenFilter(Security security) {
    return new OncePerRequestFilter() {
      @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain) throws ServletException,IOException {
        String path=req.getRequestURI(),method=req.getMethod();
        boolean open=method.equals("OPTIONS") ||
          method.equals("GET") && (path.equals("/api/health")||path.equals("/api/categories")||path.equals("/api/products")||path.startsWith("/api/products/")||path.equals("/api/payments/config")) ||
          method.equals("POST") && (path.equals("/api/auth/register")||path.equals("/api/auth/login")||path.equals("/api/payments/webhook"));
        if(path.startsWith("/api/")&&!open) {
          try {security.current(req.getHeader("Authorization"));}
          catch(org.springframework.web.server.ResponseStatusException e) {
            res.setStatus(401);res.setContentType("application/json");res.getWriter().write("{\"message\":\"Please sign in again\"}");return;
          }
        }
        chain.doFilter(req,res);
      }
    };
  }
}
