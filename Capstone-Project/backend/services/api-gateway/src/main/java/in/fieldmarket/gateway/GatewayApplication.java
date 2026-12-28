package in.fieldmarket.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration;


@SpringBootApplication(scanBasePackages={"in.fieldmarket.shared","in.fieldmarket.gateway"}, exclude=DataSourceAutoConfiguration.class)

public class GatewayApplication {
  public static void main(String[] args) { SpringApplication.run(GatewayApplication.class,args); }
}
