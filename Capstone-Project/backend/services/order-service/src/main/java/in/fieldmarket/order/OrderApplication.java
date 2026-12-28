package in.fieldmarket.order;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication(scanBasePackages={"in.fieldmarket.shared","in.fieldmarket.order"})
@EnableScheduling
public class OrderApplication {
  public static void main(String[] args) { SpringApplication.run(OrderApplication.class,args); }
}
