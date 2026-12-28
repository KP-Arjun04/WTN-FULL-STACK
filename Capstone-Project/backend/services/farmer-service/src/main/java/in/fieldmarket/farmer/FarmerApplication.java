package in.fieldmarket.farmer;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;



@SpringBootApplication(scanBasePackages={"in.fieldmarket.shared","in.fieldmarket.farmer"})

public class FarmerApplication {
  public static void main(String[] args) { SpringApplication.run(FarmerApplication.class,args); }
}
