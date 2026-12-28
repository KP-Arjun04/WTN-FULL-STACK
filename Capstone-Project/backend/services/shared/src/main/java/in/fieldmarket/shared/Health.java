package in.fieldmarket.shared;

import org.springframework.web.bind.annotation.*;
import org.springframework.core.env.Environment;
import java.util.Map;
@RestController
public class Health {
  private final Environment env;
  public Health(Environment env) { this.env=env; }
  @GetMapping("/api/health") public Map<String,String> health() {return Map.of("status","ok","service",env.getProperty("spring.application.name","fieldmarket"));}
}
