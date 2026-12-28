package in.fieldmarket.product;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;



@SpringBootApplication(scanBasePackages={"in.fieldmarket.shared","in.fieldmarket.product"})

public class ProductApplication {
  public static void main(String[] args) { SpringApplication.run(ProductApplication.class,args); }
}
