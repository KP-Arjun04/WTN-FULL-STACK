package in.fieldmarket.gateway;

import in.fieldmarket.shared.ServiceClient;
import org.springframework.context.annotation.*;
import org.springframework.web.servlet.function.RouterFunction;
import org.springframework.web.servlet.function.ServerResponse;
import org.springframework.web.servlet.function.RequestPredicate;
import org.springframework.cloud.gateway.server.mvc.handler.GatewayRouterFunctions;
import static org.springframework.cloud.gateway.server.mvc.handler.HandlerFunctions.http;
import static org.springframework.web.servlet.function.RequestPredicates.path;

@Configuration
public class GatewayRoutes {
  private final ServiceClient services;
  public GatewayRoutes(ServiceClient services) {this.services=services;}
  private RouterFunction<ServerResponse> route(String name,String... paths) {
    RequestPredicate predicate=path(paths[0]);
    for(int i=1;i<paths.length;i++) predicate=predicate.or(path(paths[i]));
    return GatewayRouterFunctions.route(name).route(predicate,http(services.base(name))).build();
  }
  @Bean RouterFunction<ServerResponse> authRoutes() {return route("AUTH","/api/auth/**");}
  @Bean RouterFunction<ServerResponse> profileRoutes() {return route("FARMER","/api/me");}
  @Bean RouterFunction<ServerResponse> productRoutes() {return route("PRODUCT","/api/products","/api/products/**","/api/categories","/api/me/products");}
  @Bean RouterFunction<ServerResponse> inventoryRoutes() {return route("INVENTORY","/api/inventory/**");}
  @Bean RouterFunction<ServerResponse> orderRoutes() {return route("ORDER","/api/orders","/api/orders/**","/api/me/dashboard","/api/me/reports/**");}
  @Bean RouterFunction<ServerResponse> paymentRoutes() {return route("PAYMENT","/api/payments/**");}
  @Bean RouterFunction<ServerResponse> notificationRoutes() {return route("NOTIFICATION","/api/notifications","/api/notifications/**");}
}
