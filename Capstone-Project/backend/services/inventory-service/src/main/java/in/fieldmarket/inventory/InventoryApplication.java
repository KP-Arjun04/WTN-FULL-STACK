package in.fieldmarket.inventory;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;



@SpringBootApplication(scanBasePackages={"in.fieldmarket.shared","in.fieldmarket.inventory"})
@EnableScheduling

public class InventoryApplication {
  public static void main(String[] args) { SpringApplication.run(InventoryApplication.class,args); }
}
