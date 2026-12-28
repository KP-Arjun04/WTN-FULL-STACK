package in.fieldmarket.shared;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;

@Component
public class InternalFilter extends OncePerRequestFilter {
  private final Security security;
  public InternalFilter(Security security) { this.security=security; }
  @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain) throws ServletException,IOException {
    if(req.getRequestURI().startsWith("/internal/")) {
      try { security.internal(req.getHeader("X-Internal-Key")); }
      catch(org.springframework.web.server.ResponseStatusException e) { res.sendError(403);return; }
    }
    chain.doFilter(req,res);
  }
}
