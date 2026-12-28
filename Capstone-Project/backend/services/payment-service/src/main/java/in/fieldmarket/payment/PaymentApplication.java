package in.fieldmarket.payment;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;



@SpringBootApplication(scanBasePackages={"in.fieldmarket.shared","in.fieldmarket.payment"})

public class PaymentApplication {
  public static void main(String[] args) { SpringApplication.run(PaymentApplication.class,args); }
}
