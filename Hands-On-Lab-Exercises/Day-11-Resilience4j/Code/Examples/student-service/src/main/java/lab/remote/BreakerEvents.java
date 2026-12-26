package lab.remote;

import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Component;
@Component
public class BreakerEvents {
    private final CircuitBreakerRegistry registry;
    public BreakerEvents(CircuitBreakerRegistry registry) { this.registry=registry; }
    @PostConstruct public void observe() {
        registry.circuitBreaker("courses").getEventPublisher()
            .onStateTransition(e->System.out.println("Courses circuit: "+e.getStateTransition()));
    }
}
